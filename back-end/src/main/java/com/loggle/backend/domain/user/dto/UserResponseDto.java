package com.loggle.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserResponseDto {
	@Schema(description = "사용자 ID", example = "1")
	private Long userId;

	@Schema(description = "이메일", example = "user@example.com")
	private String email;

	@Schema(description = "닉네임", example = "코드캣")
	private String nickname;

	@Schema(description = "프로필 이미지 URL", example = "https://cdn.example.com/images/profile.jpg")
	private String profile;
}