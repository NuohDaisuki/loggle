package com.loggle.backend.domain.stamp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.stamp.service.StampService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@Tag(name = "Stamp", description = "도장 달력 API")
@RestController
@RequestMapping("/api/v1/stamp")
@RequiredArgsConstructor
public class StampController {

	private final StampService stampService;
	private final JwtTokenProvider jwtTokenProvider;

	@GetMapping("/my")
	public ResponseEntity<?> getMyStamps(
		HttpServletRequest request,
		@RequestParam(required = false) Integer year,
		@RequestParam(required = false) Integer month
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		Object result;
		if (year != null && month != null) {
			result = stampService.getStampsByMonth(userId, year, month);
		} else if (year != null) {
			result = stampService.getStampsByYear(userId, year);
		} else {
			result = stampService.getAllStamps(userId);
		}
		return ResponseEntity.ok(ApiResult.of("도장 조회 성공", result));
	}

	@Operation(summary = "도장 통계 조회")
	@GetMapping("/my/statistics")
	public ResponseEntity<?> getStampStatistics(HttpServletRequest request) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		var result = stampService.getStampStatistics(userId);
		return ResponseEntity.ok(ApiResult.of("도장 통계 조회 성공", result));
	}
}
