package com.loggle.backend.domain.retroproject.invite;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.concurrent.TimeUnit;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;

@Component
public class InviteTokenProvider {

	private SecretKey secretKey;

	@Value("${invite.secret}")
	private String secret;

	@Value("${invite.expiration-time}")
	private long expirationMinutes;

	@PostConstruct
	public void init() {
		byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
		if (keyBytes.length < 32) {
			throw new IllegalStateException(
				"invite.secret 값은 최소 32바이트(UTF-8 기준) 이상이어야 합니다. 현재 길이: " + keyBytes.length
			);
		}
		this.secretKey = Keys.hmacShaKeyFor(keyBytes);
	}

	// Invite Token 생성
	public String createInviteToken(Long retroProjectId) {
		Date now = new Date();
		long ttlMillis = TimeUnit.MINUTES.toMillis(expirationMinutes);
		Date expireDate = new Date(now.getTime() + ttlMillis);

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
	public long getInviteTokenExpirationTimeMillis() {
		return TimeUnit.MINUTES.toMillis(expirationMinutes);
	}
}
