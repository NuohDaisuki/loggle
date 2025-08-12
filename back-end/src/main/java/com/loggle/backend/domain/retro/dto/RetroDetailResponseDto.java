package com.loggle.backend.domain.retro.dto;

import java.time.LocalDateTime;

import com.loggle.backend.domain.retrofolder.type.TemplateType;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "회고 상세 응답")
public class RetroDetailResponseDto {

	private Long retroId;
	private Long retroProjectId;
	private Long retroFolderId;
	private Boolean isTeam;
	private String title;
	private String description;
	private TemplateType template;
	private Object content;
	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;
}