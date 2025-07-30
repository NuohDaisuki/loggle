package com.loggle.backend.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Schema(description = "소셜 로그인 최초 유저 응답")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class FirstLoginResponseDto {

	@Schema(description = "사용자 이메일", example = "user@example.com")
	private String email;

	@Schema(description = "OAuth 제공자", example = "google")
	private String provider;

	@Schema(description = "OAuth 제공자 ID", example = "123456789012345678901")
	private String providerId;

	public static FirstLoginResponseDto create(String email, String provider, String providerId) {
		return new FirstLoginResponseDto(email, provider, providerId);
	}
}
