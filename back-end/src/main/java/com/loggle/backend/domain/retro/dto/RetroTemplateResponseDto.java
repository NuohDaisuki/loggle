package com.loggle.backend.domain.retro.dto;

import com.loggle.backend.domain.retrofolder.type.TemplateType;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "회고 템플릿 조회 응답 DTO")
public class RetroTemplateResponseDto {

	@Schema(description = "템플릿 타입", example = "KPT")
	private TemplateType template;
}