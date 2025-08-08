package com.loggle.backend.domain.devlog.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "개발일지 수정 결과 DTO")
public class DevlogUpdateResponseDto {
	private Long devlogProjectId;
	private Long devlogId;
}