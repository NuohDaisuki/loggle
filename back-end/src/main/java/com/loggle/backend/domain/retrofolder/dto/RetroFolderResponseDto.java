package com.loggle.backend.domain.retrofolder.dto;

import java.time.LocalDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "회고 폴더 응답 DTO")
public class RetroFolderResponseDto {
	private Long retroFolderId;
	private String title;
	private LocalDateTime createdAt;
}
