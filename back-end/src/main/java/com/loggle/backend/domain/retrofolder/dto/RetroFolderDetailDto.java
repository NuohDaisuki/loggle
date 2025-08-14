package com.loggle.backend.domain.retrofolder.dto;

import java.time.LocalDateTime;

import com.loggle.backend.domain.retrofolder.type.TemplateType;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "회고 폴더 상세 목록 응답 DTO")
public class RetroFolderDetailDto {
	private String title;
	private String description;
	private TemplateType template;
	private LocalDateTime createdAt;
}
