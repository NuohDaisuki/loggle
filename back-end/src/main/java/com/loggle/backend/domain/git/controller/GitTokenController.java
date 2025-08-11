package com.loggle.backend.domain.git.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.git.dto.GitTokenRequestDto;
import com.loggle.backend.domain.git.dto.GitTokenResponseDto;
import com.loggle.backend.domain.git.service.GitTokenService;
import com.loggle.backend.domain.git.type.GitType;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "GitToken", description = "깃 토큰 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/git")
public class GitTokenController {

	private final GitTokenService gitTokenService;
	private final JwtTokenProvider jwtTokenProvider;

	@Operation(summary = "깃 토큰 등록", description = "사용자가 새로운 깃 토큰을 등록합니다.")
	@PostMapping
	public ResponseEntity<?> createGitToken(
		HttpServletRequest request,
		@RequestBody @Valid GitTokenRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		gitTokenService.create(userId, dto);
		return ResponseEntity.ok(ApiResult.message("깃 토큰 등록 성공"));
	}

	@Operation(summary = "깃 토큰 전체 조회", description = "사용자가 등록한 모든 깃 토큰들을 조회합니다.")
	@GetMapping
	public ResponseEntity<?> getAllGitTokens(HttpServletRequest request) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		List<GitTokenResponseDto> tokens = gitTokenService.getAll(userId);
		return ResponseEntity.ok(ApiResult.of("깃 토큰 목록 조회 성공", tokens));
	}

	@Operation(summary = "깃 토큰 타입별 조회")
	@GetMapping("/type")
	public ResponseEntity<?> getGitTokensByType(
		HttpServletRequest request,
		@Parameter(description = "깃 토큰 타입 (GITHUB, GITLAB)", required = true) @RequestParam GitType type
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		List<GitTokenResponseDto> tokens = gitTokenService.getByType(userId, type);
		return ResponseEntity.ok(ApiResult.of("깃 토큰 목록 조회 성공", tokens));
	}

	@Operation(summary = "깃 토큰 수정")
	@PatchMapping("/{tokenId}")
	public ResponseEntity<?> updateGitToken(@PathVariable Long tokenId,
		HttpServletRequest request,
		@RequestBody @Valid GitTokenRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		gitTokenService.update(userId, tokenId, dto);
		return ResponseEntity.ok(ApiResult.message("깃 토큰 수정 성공"));
	}

	@Operation(summary = "깃 토큰 삭제", description = "지정한 깃 토큰을 삭제합니다.")
	@DeleteMapping("/{tokenId}")
	public ResponseEntity<?> deleteGitToken(
		@Parameter(description = "깃 토큰 ID", required = true) @PathVariable Long tokenId,
		HttpServletRequest request
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		gitTokenService.delete(userId, tokenId);
		return ResponseEntity.ok(ApiResult.message("깃 토큰 삭제 성공"));
	}
}
