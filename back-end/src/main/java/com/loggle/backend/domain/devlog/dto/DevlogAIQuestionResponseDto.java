package com.loggle.backend.domain.devlog.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "AI 질문 응답")
public class DevlogAIQuestionResponseDto {
	private QuestionDto question;
}