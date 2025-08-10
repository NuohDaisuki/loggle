package com.loggle.backend.domain.retro.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.loggle.backend.domain.retrofolder.type.TemplateType;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
@Schema(description = "AI 회고 초안 생성 응답")
public class RetroAIDraftResponseDto {

	@Schema(description = "사용된 템플릿")
	private TemplateType template;

	@Schema(description = "AI 생성 회고 내용")
	@JsonProperty("aiRetro")
	private Object aiRetro; // 템플릿에 따라 다른 객체 구조
}