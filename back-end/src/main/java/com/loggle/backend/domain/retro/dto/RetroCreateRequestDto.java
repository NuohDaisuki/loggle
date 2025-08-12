package com.loggle.backend.domain.retro.dto;

import com.loggle.backend.domain.retrofolder.type.TemplateType;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "회고 저장 요청")
public class RetroCreateRequestDto {

	// @NotNull(message = "회고 프로젝트 ID는 필수입니다.")
	private Long retroProjectId;

	private Long retroFolderId; // 팀 프로젝트용

	@Size(max = 100, message = "제목은 100자 이내여야 합니다.")
	private String title;        // 개인 프로젝트용

	@Size(max = 500, message = "설명은 500자 이내여야 합니다.")
	private String description;    // 개인 프로젝트용

	@Schema(description = "템플릿 타입", allowableValues = {"KPT", "TIL", "CSS", "NONE"})
	@Enumerated(EnumType.STRING)
	private TemplateType template;  // 개인 프로젝트용

	@NotNull(message = "회고 내용은 필수입니다.")
	private Object content; // 공통, 템플릿에 따라 다른 구조
}