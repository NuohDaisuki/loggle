package com.loggle.backend.domain.devlog.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "개발일지 AI 프리뷰 응답 DTO")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DevlogAIPreviewResponseDto {

	@Schema(description = "요약 리스트 (문장 단위)")
	private List<String> summary;

	@Schema(description = "질문 리스트")
	private List<String> questions;

	@Schema(description = "태그 리스트")
	private List<String> tags;

}