package com.loggle.backend.domain.retroproject.dto;

import java.time.LocalDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
@Schema(description = "회고 프로젝트 응답 DTO")
public class RetroProjectResponseDto {

	@Schema(description = "회고 프로젝트 ID", example = "1")
	private Long retroProjectId;

	@Schema(description = "관리자 ID", example = "3")
	private Long ownerId;

	@Schema(description = "회고 프로젝트 이름", example = "7월 회고")
	private String title;

	// @Schema(description = "회고 프로젝트 설명", example = "전체 회고입니다")
	// private String description;

	@Schema(description = "팀 회고 여부", example = "true")
	private Boolean isTeam;

	private LocalDateTime createdAt;
}
