package com.loggle.backend.domain.retroproject.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;

@Getter
@Schema(description = "회고 프로젝트 요청 DTO")
public class RetroProjectRequestDto {

	@NotBlank
	@Schema(description = "회고 프로젝트 이름", example = "7월 4주차 회고")
	private String title;

	// @Schema(description = "회고 프로젝트 설명", example = "팀 회고입니다")
	// private String description;

	@NotNull
	@Schema(description = "팀 회고 여부", example = "true")
	private Boolean isTeam;

	@Schema(description = "개인 회고일 때 연결할 DevlogProject ID (팀 회고는 미사용)", example = "3")
	private Long devlogProjectId; // OPTIONAL(개인일 때만 사용)
}
