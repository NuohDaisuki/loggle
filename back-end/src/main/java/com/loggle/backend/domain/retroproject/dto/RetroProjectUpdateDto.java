package com.loggle.backend.domain.retroproject.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;

@Getter
@Schema(description = "회고 프로젝트 수정 요청 DTO")
public class RetroProjectUpdateDto {

	@NotBlank
	@Schema(description = "회고 프로젝트 이름", example = "7월 4주차 회고")
	private String title;

	// @Schema(description = "회고 프로젝트 설명", example = "팀 회고입니다")
	// private String description;

}
