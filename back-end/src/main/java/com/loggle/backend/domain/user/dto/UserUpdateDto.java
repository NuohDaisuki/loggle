package com.loggle.backend.domain.user.dto;

import org.springframework.web.multipart.MultipartFile;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class UserUpdateDto {

	@Schema(description = "변경할 닉네임", example = "업데이트닉")
	@Size(min = 1, max = 20, message = "닉네임은 1~20자 이내여야 합니다.")
	private String nickname;

	@Schema(description = "변경할 프로필 이미지 URL", example = "https://cdn.example.com/new-profile.jpg")
	private MultipartFile profile;
}
