package com.loggle.backend.domain.auth.service;

import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.auth.redis.RefreshTokenService;
import com.loggle.backend.global.util.CookieUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenService refreshTokenService;

    public void logout(HttpServletRequest request, HttpServletResponse response) {
        // 1. 쿠키에서 AccessToken 추출
        String accessToken = jwtTokenProvider.extractAccessTokenFromCookie(request);

        // 2. 토큰 유효성 검사 (옵션)
        jwtTokenProvider.validateToken(accessToken);

        // 3. userId 추출
        String userId = jwtTokenProvider.getUserIdFromToken(accessToken);

        // 4. Redis에서 RefreshToken 삭제
        refreshTokenService.deleteRefreshToken(userId);

        // 5. AccessToken 쿠키 제거
        CookieUtil.deleteAccessTokenCookie(response, false, false);
        CookieUtil.deleteRefreshTokenCookie(response, false, false);
    }

    public void reissueAccessToken(HttpServletRequest request, HttpServletResponse response) {
        // 1. 쿠키에서 RefreshToken 꺼내기
        String refreshToken = jwtTokenProvider.extractRefreshTokenFromCookie(request);

        // 2. 유효성 검사
        jwtTokenProvider.validateToken(refreshToken);

        // 3. subject (userId) 추출
        String userId = jwtTokenProvider.getUserIdFromToken(refreshToken);

        // 4. Redis에서 저장된 refreshToken 확인
        String storedToken = refreshTokenService.getRefreshToken(userId);

        if (!refreshToken.equals(storedToken)) {
            throw new IllegalArgumentException("토큰 정보가 일치하지 않습니다.");
        }

        // 5. 새로운 AccessToken 발급
        String newAccessToken = jwtTokenProvider.createAccessToken(Long.parseLong(userId));
        long accessExpiresAt = jwtTokenProvider.getExpiration(newAccessToken);

        // 새로운 RefreshToken 발급
        String newRefreshToken = jwtTokenProvider.createRefreshToken(Long.parseLong(userId));
        long refreshExpireAt = jwtTokenProvider.getExpiration(newRefreshToken);

        long now = System.currentTimeMillis();

        int accessMaxAge = (int) ((accessExpiresAt - now) / 1000);
        int refreshMaxAge = (int) ((refreshExpireAt - now) / 1000);

        // RefreshToken는 삭제 후 저장
        refreshTokenService.deleteRefreshToken(userId);
        refreshTokenService.saveRefreshToken(userId, newRefreshToken, refreshMaxAge);

        // 쿠키로 전달
        CookieUtil.setAccessTokenCookie(newAccessToken, response, false, false, Integer.MAX_VALUE);
        CookieUtil.setRefreshTokenCookie(newRefreshToken, response, false, false, Integer.MAX_VALUE);

    }
}
