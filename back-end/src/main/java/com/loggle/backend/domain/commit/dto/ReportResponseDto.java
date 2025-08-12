package com.loggle.backend.domain.commit.dto;

import java.util.List;

import com.loggle.backend.domain.devlog.dto.QuestionDto;
import com.loggle.backend.domain.devlog.dto.SourceDataDto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "festAPI 개발일지 요약과 질문 응답 DTO")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReportResponseDto {

	@Schema(description = "요약 대상 기간 (예: 2025.07.01 ~ 2025.07.03)")
	private String period;

	@Schema(description = "제목")
	private String title;

	@Schema(description = "요약 리스트 (문장 단위)")
	private List<String> summary;

	@Schema(description = "질문 리스트")
	private List<QuestionDto> questions;

	@Schema(description = "태그 리스트")
	private List<String> tags;

	@Schema(description = "소스 데이터 (선택)")
	private SourceDataDto sourceData;

}