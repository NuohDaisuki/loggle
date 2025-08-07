package com.loggle.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class UserCreateRequestDto {

	@Schema(description = "사용자 이메일", example = "user@example.com")
	@NotBlank(message = "이메일은 필수입니다.")
	@Email(message = "유효한 이메일 형식이어야 합니다.")
	private String email;

	@Schema(description = "사용자 닉네임", example = "코드캣")
	@NotBlank(message = "닉네임은 필수입니다.")
	private String nickname;

	@Schema(description = "프로필 이미지 URL", example = "https://cdn.example.com/images/profile.jpg")
	private String profile;
}
