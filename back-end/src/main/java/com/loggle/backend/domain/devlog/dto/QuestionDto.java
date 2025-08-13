package com.loggle.backend.domain.devlog.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuestionDto {

	@Schema(description = "질문 유형 (decision, difficulty, improvement, etc.)")
	private String type;

	@Schema(description = "질문 본문")
	private String question;

	@Schema(description = "질문이 생성된 근거 또는 참고 위치")
	private String contextSource;
}