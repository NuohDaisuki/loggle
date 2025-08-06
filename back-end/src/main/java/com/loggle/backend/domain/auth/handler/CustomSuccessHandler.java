package com.loggle.backend.domain.auth.handler;

import java.io.IOException;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.auth.oauth.CustomOAuth2User;
import com.loggle.backend.domain.auth.redis.RefreshTokenService;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.domain.user.repository.UserRepository;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class CustomSuccessHandler implements AuthenticationSuccessHandler {

	@Value("${front.redirect-uri}")
	private String redirectUri;

	private final UserRepository userRepository;
	private final JwtTokenProvider jwtTokenProvider;
	private final RefreshTokenService refreshTokenService;

	@Override
	public void onAuthenticationSuccess(
		HttpServletRequest request,
		HttpServletResponse response,
		Authentication authentication
	) throws IOException, ServletException {

		CustomOAuth2User oAuth2User = (CustomOAuth2User)authentication.getPrincipal();

		String nickname = oAuth2User.getName();
		String email = oAuth2User.getEmail();
		String provider = oAuth2User.getProvider();
		String providerId = oAuth2User.getProviderId();

		boolean isFirst = false;
		User user;

		Optional<User> optionalUser = userRepository.findByProviderAndProviderId(provider, providerId);

		if (optionalUser.isEmpty()) {
			isFirst = true;
			user = User.create(email, nickname, null, provider, providerId);
			userRepository.save(user);
		} else {
			user = optionalUser.get();
		}

		String accessToken = jwtTokenProvider.createAccessToken(user.getUserId());
		long accessExpiresAt = jwtTokenProvider.getExpiration(accessToken);

		String refreshToken = jwtTokenProvider.createRefreshToken(user.getUserId());
		long refreshExpireAt = jwtTokenProvider.getExpiration(refreshToken);

		long now = System.currentTimeMillis();

		log.debug("[Swagger Test] 발급된 Access Token: {}", accessToken);

		// AccessToken는 쿠키로 전달
		Cookie accessTokenCookie = new Cookie("Authorization", accessToken);
		accessTokenCookie.setHttpOnly(true);
		// accessTokenCookie.setSecure(true); https일 때만 전달 (개발 시 생략)
		accessTokenCookie.setPath("/");
		accessTokenCookie.setMaxAge((int)((accessExpiresAt - now) / 1000));
		response.addCookie(accessTokenCookie);

		// RefreshToken는 Redis에 저장
		refreshTokenService.saveRefreshToken(user.getUserId().toString(), refreshToken,
			(int)((refreshExpireAt - now) / 1000));

		// 프론트로 리다이렉트
		response.sendRedirect(String.format("http://localhost:5173/google-redirect?isFirst=%s", isFirst));
	}
}
