package com.loggle.backend.domain.devlogproject.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "레포지토리 정보 값 타입")
public class RepoInfoDto {
	
	@NotBlank(message = "레포지토리 타입은 필수입니다.")
	@Pattern(regexp = "github|gitlab", message = "레포지토리 타입은 github|gitlab 중 하나여야 합니다.")
	private String type;  // e.g., "github", "gitlab"

	@NotBlank(message = "레포지토리 URL은 필수입니다.")
	private String url;
}

