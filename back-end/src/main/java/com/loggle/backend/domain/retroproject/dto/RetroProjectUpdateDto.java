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

	@Schema(description = "개인 회고일 때만 허용되는 연결 DevlogProject ID (팀 회고는 미사용)", example = "3")
	private Long devlogProjectId; // 개인만 사용, 팀은 무시/검증 실패

}
