package com.loggle.backend.domain.retro.dto;

import java.time.LocalDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "회고 목록 응답")
public class RetroListResponseDto {

	private Long retroId;
	private String title;
	private Long authorId;
	private LocalDateTime createdAt;
}