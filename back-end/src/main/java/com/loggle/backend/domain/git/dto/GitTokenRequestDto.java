package com.loggle.backend.domain.git.dto;

import com.loggle.backend.domain.git.type.GitType;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Git 토큰 요청")
public class GitTokenRequestDto {

	@NotNull(message = "토큰 타입은 필수입니다.")
	private GitType type;

	@NotBlank(message = "AccessToken은 필수입니다.")
	private String accessToken;

	// @NotBlank(message = "토큰 별칭은 필수입니다.")
	@Size(max = 20, message = "20자 이내")
	private String name;
}