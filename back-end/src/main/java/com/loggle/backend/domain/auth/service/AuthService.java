package com.loggle.backend.domain.auth.service;

import com.loggle.backend.domain.auth.dto.UserLoginRequestDto;
import com.loggle.backend.domain.auth.dto.UserLoginResponseDto;
import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.auth.redis.RefreshTokenService;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.domain.user.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenService refreshTokenService;
    private final UserRepository userRepository;

    public void signUp(@Valid UserLoginRequestDto request) {
        // 1. 이메일 중복 체크 (OAuth2에서 이미 이메일로 로그인한 경우)
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateKeyException("이미 등록된 이메일입니다.");
        }

        // 2. User 엔티티 생성 및 저장
        User user = User.create(
                request.getEmail(),
                request.getNickname(),
                request.getProfile(),
                request.getProvider(),
                request.getProviderId()
        );

        userRepository.save(user);
    }

    public void logout(HttpServletRequest request, HttpServletResponse response) {
        // 1. 쿠키에서 AccessToken 추출
        String accessToken = jwtTokenProvider.extractTokenFromCookie(request);

        // 2. 토큰 유효성 검사 (옵션)
        if (!jwtTokenProvider.validateToken(accessToken)) {
            throw new IllegalArgumentException("유효하지 않은 토큰입니다.");
        }

        // 3. userId 추출
        String userId = jwtTokenProvider.getUserIdFromToken(accessToken);

        // 4. Redis에서 RefreshToken 삭제
        refreshTokenService.deleteRefreshToken(userId);

        // 5. AccessToken 쿠키 제거
        Cookie expiredCookie = new Cookie("Authorization", null);
        expiredCookie.setHttpOnly(true);
        expiredCookie.setPath("/");
        expiredCookie.setMaxAge(0);
        response.addCookie(expiredCookie);
    }

    public UserLoginResponseDto reissueAccessToken(HttpServletRequest request, HttpServletResponse response) {
        // 1. 쿠키에서 RefreshToken 꺼내기
        String refreshToken = jwtTokenProvider.extractTokenFromCookie(request);

        // 2. 유효성 검사
        if (!jwtTokenProvider.validateToken(refreshToken)) {
            throw new IllegalArgumentException("유효하지 않은 리프레시 토큰입니다.");
        }

        // 3. subject (userId) 추출
        String userId = jwtTokenProvider.getUserIdFromToken(refreshToken);

        // 4. Redis에서 저장된 refreshToken 확인
        String storedToken = refreshTokenService.getRefreshToken(userId);

        if (!refreshToken.equals(storedToken)) {
            throw new IllegalArgumentException("토큰 정보가 일치하지 않습니다.");
        }

        // 5. 새로운 AccessToken 발급
        String newAccessToken = jwtTokenProvider.createAccessToken(Long.parseLong(userId));
        long expiresAt = jwtTokenProvider.getExpiration(newAccessToken);
        long now = System.currentTimeMillis();
        int maxAge = (int) ((expiresAt - now) / 1000);

        // 6. HttpOnly 쿠키로 전달
        Cookie accessTokenCookie = new Cookie("Authorization", newAccessToken);
        accessTokenCookie.setHttpOnly(true);
        accessTokenCookie.setPath("/");
        accessTokenCookie.setMaxAge(maxAge);
        response.addCookie(accessTokenCookie);

        // 7. 응답 DTO 반환
        return UserLoginResponseDto.create(maxAge, false);
    }
}
