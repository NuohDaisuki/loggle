package com.loggle.backend.domain.devlog.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "AI 요약/질문 생성 응답")
public class DevlogAIPreviewResponseDto {
	private String summary;
	private List<String> questions;
	private List<String> tags;
}