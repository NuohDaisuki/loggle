package com.loggle.backend.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "구글 로그인 사용자 정보 DTO")
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class GoogleUserInfoDto {

	@Schema(description = "OAuth 제공자 ID", example = "11223344556677889900")
	private String providerId;

	@Schema(description = "사용자 이메일", example = "user@gmail.com")
	private String email;

	@Schema(description = "이메일 인증 여부", example = "true")
	private Boolean emailVerified;
}
