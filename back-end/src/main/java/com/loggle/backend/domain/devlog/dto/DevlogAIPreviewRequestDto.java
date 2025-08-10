package com.loggle.backend.domain.devlog.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "AI 요약/질문 생성 요청")
public class DevlogAIPreviewRequestDto {

	@NotNull(message = "devlogProjectId는 필수입니다.")
	private Long devlogProjectId;

	private String prompt;
}