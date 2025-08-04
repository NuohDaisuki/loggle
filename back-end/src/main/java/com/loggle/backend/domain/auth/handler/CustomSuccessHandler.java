package com.loggle.backend.domain.auth.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.loggle.backend.domain.auth.dto.FirstLoginResponseDto;
import com.loggle.backend.domain.auth.dto.UserLoginResponseDto;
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
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class CustomSuccessHandler implements AuthenticationSuccessHandler {

    private final ObjectMapper objectMapper;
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

        String email = oAuth2User.getEmail();
        String provider = oAuth2User.getProvider();
        String providerId = oAuth2User.getProviderId();

        Optional<User> optionalUser = userRepository.findByProviderAndProviderId(provider, providerId);

        if (optionalUser.isEmpty()) {
            // 최초 로그인: 프론트에서 닉네임/프로필 추가 받도록 안내
            FirstLoginResponseDto dto = FirstLoginResponseDto.create(email, provider, providerId, true);

            response.setContentType("application/json");
            response.setStatus(HttpServletResponse.SC_OK);
            objectMapper.writeValue(response.getWriter(), dto);
            return;
        }
        // 기존 사용자: JWT 발급 및 쿠키 설정
        User user = optionalUser.get();

        String accessToken = jwtTokenProvider.createAccessToken(user.getUserId());
        long accessExpiresAt = jwtTokenProvider.getExpiration(accessToken);

        String refreshToken = jwtTokenProvider.createRefreshToken(user.getUserId());
        long refreshExpireAt = jwtTokenProvider.getExpiration(refreshToken);

        long now = System.currentTimeMillis();

        // AccessToken는 쿠키로 전달
        Cookie accessTokenCookie = new Cookie("Authorization", accessToken);
        accessTokenCookie.setHttpOnly(true);
        accessTokenCookie.setPath("/");

        accessTokenCookie.setMaxAge((int) ((accessExpiresAt - now) / 1000));
        response.addCookie(accessTokenCookie);

        // RefreshToken는 Redis에 저장
        refreshTokenService.saveRefreshToken(user.getUserId().toString(), refreshToken, (int) ((refreshExpireAt - now) / 1000));

        UserLoginResponseDto dto = UserLoginResponseDto.create((int) ((accessExpiresAt - now) / 1000), false);

        response.setContentType("application/json");
        response.setStatus(HttpServletResponse.SC_OK);
        objectMapper.writeValue(response.getWriter(), dto);
    }
}
