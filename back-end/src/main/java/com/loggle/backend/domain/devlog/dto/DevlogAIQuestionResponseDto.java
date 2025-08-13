package com.loggle.backend.domain.devlog.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
@Schema(description = "AI 질문 응답")
public class DevlogAIQuestionResponseDto {
	private String question;
}