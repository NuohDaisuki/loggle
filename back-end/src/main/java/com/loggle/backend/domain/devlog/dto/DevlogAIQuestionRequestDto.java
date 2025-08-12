package com.loggle.backend.domain.devlog.dto;

import java.util.List;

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
@Schema(description = "AI 질문 추가 요청")
public class DevlogAIQuestionRequestDto {

	@NotNull(message = "devlogProjectId는 필수입니다.")
	private Long devlogProjectId;

	private String prompt;

	@Schema(description = "선택된 커밋 해시 목록 (없으면 전체 커밋 사용)")
	private List<String> selectedCommitHashes; // optional
}
