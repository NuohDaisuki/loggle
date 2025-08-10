package com.loggle.backend.domain.stamp.dto;

import java.time.LocalDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "도장 정보 (달력용)")
public class StampResponseDto {

	@Schema(description = "도장 ID", example = "1")
	private Long stampId;

	@Schema(description = "개발일지 ID", example = "1")
	private Long devlogId;

	@Schema(description = "개발일지 제목", example = "Spring Boot 학습일지")
	private String devlogTitle;

	@Schema(description = "도장 생성 시각 (개발일지 작성일)", example = "2025-08-07T14:30:00")
	private LocalDateTime createdAt;
}