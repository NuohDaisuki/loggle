package com.loggle.backend.domain.devlogproject.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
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
@Schema(description = "개발일지 프로젝트 생성/수정 요청")
public class DevlogProjectRequestDto {

	@NotBlank(message = "프로젝트 이름은 필수입니다.")
	@Size(max = 100, message = "프로젝트 이름은 100자 이하여야 합니다.")
	private String title;

	@Size(max = 500, message = "설명은 500자 이하여야 합니다.")
	private String description;

	@NotNull(message = "레포지토리 목록은 필수입니다.")
	@Size(min = 1, message = "레포지토리는 최소 1개 이상이어야 합니다.")
	@Valid // 리스트 항목(RepoInfo)까지 검증
	private List<RepoInfoDto> repositories;
}
