package com.loggle.backend.global.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Health", description = "서비스 상태 확인 API")
@RestController
@RequestMapping("/api/v1")
public class HealthController {

	@Operation(summary = "서비스 상태 확인")
	@GetMapping("/health")
	public ResponseEntity<?> health() {
		return ResponseEntity.ok(ApiResult.message("자바 백엔드 서비스가 실행되었어요"));
	}
}