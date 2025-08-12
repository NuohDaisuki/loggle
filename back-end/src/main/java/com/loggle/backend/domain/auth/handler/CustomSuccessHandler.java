package com.loggle.backend.domain.auth.handler;

import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.auth.oauth.CustomOAuth2User;
import com.loggle.backend.domain.auth.redis.RefreshTokenService;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.domain.user.repository.UserRepository;
import com.loggle.backend.global.util.CookieUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Optional;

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

        CustomOAuth2User oAuth2User = (CustomOAuth2User) authentication.getPrincipal();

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

        int accessMaxAge = (int) ((accessExpiresAt - now) / 1000);
        int refreshMaxAge = (int) ((refreshExpireAt - now) / 1000);

        // RefreshToken는 Redis에 저장
        refreshTokenService.saveRefreshToken(user.getUserId().toString(), refreshToken, refreshMaxAge);

        // AccessToken, RefreshToken는 쿠키로 전달
        CookieUtil.setAccessTokenCookie(accessToken, response, false, false, Integer.MAX_VALUE);
        CookieUtil.setRefreshTokenCookie(refreshToken, response, false, false, Integer.MAX_VALUE);

        // 프론트로 리다이렉트
        response.sendRedirect(String.format("%s?isFirst=%s", redirectUri, isFirst));
    }
}
