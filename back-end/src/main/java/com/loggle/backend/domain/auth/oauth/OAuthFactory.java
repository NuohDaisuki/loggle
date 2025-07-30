package com.loggle.backend.domain.auth.oauth;

import java.util.Map;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.loggle.backend.domain.auth.dto.GoogleUserInfoDto;

public class OAuthFactory {

	private static final ObjectMapper mapper = new ObjectMapper();

	public static SocialOAuth from(String provider, Map<String, Object> attributes) {
		return switch (provider.toLowerCase()) {
			case "google" -> {
				GoogleUserInfoDto userInfo = mapper.convertValue(attributes, GoogleUserInfoDto.class);
				yield new GoogleOAuth(userInfo);
			}
			default -> throw new IllegalArgumentException("지원하지 않는 소셜 로그인입니다. " + provider);
		};
	}
}
