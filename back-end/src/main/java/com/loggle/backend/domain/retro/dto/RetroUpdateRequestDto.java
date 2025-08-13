package com.loggle.backend.domain.retro.dto;

import io.swagger.v3.oas.annotations.media.Schema;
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
@Schema(description = "회고 수정 요청")
public class RetroUpdateRequestDto {

	@Size(max = 100, message = "제목은 100자 이내여야 합니다.")
	private String title; // 개인 프로젝트만 수정 가능

	@Size(max = 500, message = "설명은 500자 이내여야 합니다.")
	private String description; // 개인 프로젝트만 수정 가능

	@NotNull(message = "회고 내용은 필수입니다.")
	private Object content; // 모든 회고에서 수정 가능
}