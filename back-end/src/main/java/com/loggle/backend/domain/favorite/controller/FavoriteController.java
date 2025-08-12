package com.loggle.backend.domain.favorite.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.favorite.service.FavoriteService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/favorites")
public class FavoriteController {

	private final FavoriteService favoriteService;
	private final JwtTokenProvider jwtTokenProvider;

	@Operation(summary = "즐겨찾기 추가")
	@PostMapping("/{devlogId}")
	public ResponseEntity<?> create(HttpServletRequest request, @PathVariable Long devlogId) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		favoriteService.create(userId, devlogId);
		return ResponseEntity.ok(ApiResult.message("즐겨찾기 추가 성공"));
	}

	@Operation(summary = "즐겨찾기 삭제")
	@DeleteMapping("/{devlogId}")
	public ResponseEntity<?> delete(HttpServletRequest request, @PathVariable Long devlogId) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		favoriteService.delete(userId, devlogId);
		return ResponseEntity.ok(ApiResult.message("즐겨찾기 삭제 성공"));
	}
}