package com.loggle.backend.domain.retro.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "회고 수정 결과")
public class RetroUpdateResponseDto {
	private Long retroId;
}