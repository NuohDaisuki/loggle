package com.loggle.backend.domain.auth.jwt;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

    private final UserDetailsService userDetailsService;

    private SecretKey secretKey;

    @Value("${spring.jwt.secret}")
    private String secret;

    @Value("${spring.jwt.token.access-expiration-time}")
    private long accessExpirationTime;

    @Value("${spring.jwt.token.refresh-expiration-time}")
    private long refreshExpirationTime;

    @PostConstruct
    public void init() {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    // Access Token 생성
    public String createAccessToken(Long userId) {
        return createToken(userId, accessExpirationTime);
    }

    // Refresh Token 생성
    public String createRefreshToken(Long userId) {
        return createToken(userId, refreshExpirationTime);
    }

    private String createToken(Long userId, long expirationMs) {
        Date now = new Date();
        Date expireDate = new Date(now.getTime() + expirationMs);
        return Jwts.builder()
                .setSubject(userId.toString())
                .setIssuedAt(now)
                .setExpiration(expireDate)
                .signWith(secretKey, SignatureAlgorithm.HS256)
                .compact();
    }

    // JWT 유효성 검사
    public boolean validateToken(String token) {
        try {
            // 1. 파서 생성 → 서명 키 설정
            Jwts.parserBuilder()
                    .setSigningKey(secretKey)
                    .build()
                    // 2. JWT를 파싱 → 유효하지 않으면 예외 발생
                    .parseClaimsJws(token);
            return true; // 3. 파싱 성공 → 유효한 토큰
        } catch (JwtException | IllegalArgumentException e) {
            // 4. 서명 오류, 만료, 손상 등 문제가 있으면 false
            return false;
        }
    }

    // JWT에서 userId(subject)를 추출하는 메서드
    public String getUserIdFromToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(secretKey)
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();  // 저장된 userId가 문자열로 반환됨
    }

    // JWT에서 사용자 ID(subject)를 추출하고, 인증(Authentication) 객체를 생성하는 메서드
    public Authentication getAuthentication(String token) {
        // 1. JWT를 파싱하고 Claims(내용) 꺼내기
        String subject = getUserIdFromToken(token);

        // 2. subject(userId)로 사용자 정보 조회 (UserDetailsService)
        UserDetails userDetails = userDetailsService.loadUserByUsername(subject);

        // 3. 스프링 시큐리티 인증 객체 생성 (비밀번호 없음, 권한 포함)
        return new UsernamePasswordAuthenticationToken(userDetails, "", userDetails.getAuthorities());
    }

    // 만료 시간 반환 메서드
    public long getExpiration(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(secretKey)
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getExpiration()
                .getTime();
    }

    // 토큰이 만료됐는지 여부
    public boolean isTokenExpired(String token) {
        Date expiration = Jwts.parserBuilder()
                .setSigningKey(secretKey)
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getExpiration();
        return expiration.before(new Date());
    }

    // HttpOnly Cookie에서 AccessToken 추출
    public String extractTokenFromCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("Authorization".equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }
}
