package com.loggle.backend.domain.favorite.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.favorite.service.FavoriteService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/favorites")
public class FavoriteController {

	private final FavoriteService favoriteService;

	@Operation(summary = "즐겨찾기 추가")
	@PostMapping("/{devlogId}")
	public ResponseEntity<?> create(@RequestHeader("X-User-Id") Long userId,
		@PathVariable Long devlogId) {
		favoriteService.create(userId, devlogId);
		return ResponseEntity.ok(ApiResult.message("즐겨찾기 추가 성공"));
	}

	@Operation(summary = "즐겨찾기 삭제")
	@DeleteMapping("/{devlogId}")
	public ResponseEntity<?> delete(@RequestHeader("X-User-Id") Long userId,
		@PathVariable Long devlogId) {
		favoriteService.delete(userId, devlogId);
		return ResponseEntity.ok(ApiResult.message("즐겨찾기 삭제 성공"));
	}
}