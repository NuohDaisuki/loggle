package com.loggle.backend.domain.devlogproject.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "개발일지 프로젝트 수정 결과 DTO")
public class DevlogProjectUpdateResponseDto {
	private Long devlogProjectId;
}