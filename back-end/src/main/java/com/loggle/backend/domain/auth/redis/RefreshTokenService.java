package com.loggle.backend.domain.auth.redis;

import java.util.concurrent.TimeUnit;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class RefreshTokenService { // Redis에 RefreshToken 저장/조회/삭제/검증 담당

	private final RedisTemplate<String, String> redisTemplate;

	// 저장
	public void saveRefreshToken(String userId, String refreshToken, int refreshExpirationTime) {
		redisTemplate.opsForValue().set(userId, refreshToken, refreshExpirationTime, TimeUnit.SECONDS);
		log.debug("레디스 저장 서비스 >> userId: {}, refreshToken: {}, TTL(seconds): {}",
			userId, refreshToken, refreshExpirationTime);
	}

	// 조회
	public String getRefreshToken(String key) {
		return redisTemplate.opsForValue().get(key);
	}

	// 삭제
	public void deleteRefreshToken(String key) {
		redisTemplate.delete(key);
	}

	// 동일한 Refresh token 인지 확인
	public boolean isSameToken(String userKey, String tokenToCheck) {
		String savedToken = redisTemplate.opsForValue().get(userKey);
		return tokenToCheck.equals(savedToken);
	}
}
