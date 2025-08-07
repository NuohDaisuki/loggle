package com.loggle.backend.domain.retroproject.invite;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class InviteTokenProvider {

    private SecretKey secretKey;

    @Value("${invite.secret}")
    private String secret;

    @Value("${invite.expiration-time}")
    private long inviteExpirationTime;

    @PostConstruct
    public void init() {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    // Invite Token 생성
    public String createInviteToken(Long retroProjectId) {
        Date now = new Date();
        Date expireDate = new Date(now.getTime() + inviteExpirationTime);
        return Jwts.builder()
                .setSubject(retroProjectId.toString())
                .setIssuedAt(now)
                .setExpiration(expireDate)
                .signWith(secretKey, SignatureAlgorithm.HS256)
                .compact();
    }

    // 유효성 검사
    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(secretKey)
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    // 회고 프로젝트 ID 추출
    public String getRetroProjectIdFromToken(String inviteToken) {
        return Jwts.parserBuilder()
                .setSigningKey(secretKey)
                .build()
                .parseClaimsJws(inviteToken)
                .getBody()
                .getSubject();
    }

    // 만료 기간 리턴 (ms 단위)
    public long getInviteTokenExpirationTime() {
        return inviteExpirationTime;
    }
}
