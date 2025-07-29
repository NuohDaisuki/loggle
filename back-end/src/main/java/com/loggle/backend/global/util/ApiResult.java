package com.loggle.backend.global.util;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;

@Getter
@Schema(description = "기본 API 응답")
public class ApiResult<T> {
	
	private final boolean success = true; // 항상 true

	@Schema(description = "응답 메시지")
	private final String message;

	@Schema(description = "응답 데이터 (객체 또는 리스트)")
	private final T data;

	private ApiResult(String message, T data) {
		this.message = message;
		this.data = data;
	}

	public static <T> ApiResult<T> of(String message, T data) {
		return new ApiResult<>(message, data);
	}

	public static ApiResult<Void> message(String message) {
		return new ApiResult<>(message, null);
	}
}
