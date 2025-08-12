package com.loggle.backend.domain.git.type;

import com.fasterxml.jackson.annotation.JsonCreator;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;

@Getter
@Schema(description = "깃 토큰 타입")
public enum GitType {
	GITHUB, GITLAB;

	@JsonCreator
	public static GitType from(String value) {
		return GitType.valueOf(value.toUpperCase());
	}
	
}
