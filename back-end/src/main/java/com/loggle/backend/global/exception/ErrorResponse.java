package com.loggle.backend.global.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 예외 발생 시 클라이언트에게 전달할 공통 응답 객체
 */
@Getter
@AllArgsConstructor
public class ErrorResponse {
	private final boolean success = false;
	private String message;
}
