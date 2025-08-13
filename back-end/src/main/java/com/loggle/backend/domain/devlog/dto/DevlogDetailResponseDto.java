package com.loggle.backend.domain.devlog.dto;

import java.time.LocalDateTime;
import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "개발일지 상세 응답")
public class DevlogDetailResponseDto {
	private Long devlogId;
	private Long devlogProjectId;
	private String devlogProjectTitle;
	private String title;
	private String content;
	private List<String> tags;
	private boolean isFavorite;
	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;
}
