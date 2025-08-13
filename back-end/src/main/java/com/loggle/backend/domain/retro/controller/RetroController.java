package com.loggle.backend.domain.retro.controller;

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
import com.loggle.backend.domain.retro.dto.RetroAIDraftRequestDto;
import com.loggle.backend.domain.retro.dto.RetroAIDraftResponseDto;
import com.loggle.backend.domain.retro.dto.RetroCreateRequestDto;
import com.loggle.backend.domain.retro.dto.RetroDetailResponseDto;
import com.loggle.backend.domain.retro.dto.RetroListResponseDto;
import com.loggle.backend.domain.retro.dto.RetroTemplateResponseDto;
import com.loggle.backend.domain.retro.dto.RetroUpdateRequestDto;
import com.loggle.backend.domain.retro.dto.RetroUpdateResponseDto;
import com.loggle.backend.domain.retro.service.RetroService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "Retro", description = "회고 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/retros")
public class RetroController {

	private final RetroService retroService;
	private final JwtTokenProvider jwtTokenProvider;

	@Operation(summary = "회고 템플릿 조회")
	@GetMapping("/templates")
	public ResponseEntity<?> getTemplate(
		HttpServletRequest request,
		@RequestParam Long retroProjectId,
		@RequestParam Long retroFolderId
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		RetroTemplateResponseDto response = retroService.getTemplate(userId, retroProjectId, retroFolderId);
		return ResponseEntity.ok(ApiResult.of("회고 템플릿 조회 성공", response));
	}

	@Operation(summary = "AI 회고 초안 생성 (휘발성)")
	@PostMapping("/drafts")
	public ResponseEntity<?> generateDraft(
		HttpServletRequest request,
		@RequestBody @Valid RetroAIDraftRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		RetroAIDraftResponseDto response = retroService.generateDraft(userId, dto);
		return ResponseEntity.ok(ApiResult.of("AI 회고 초안 생성 완료", response));
	}

	@Operation(summary = "회고 저장")
	@PostMapping
	public ResponseEntity<?> createRetro(
		HttpServletRequest request,
		@RequestBody @Valid RetroCreateRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		retroService.createRetro(userId, dto);
		return ResponseEntity.ok(ApiResult.message("회고 저장 성공"));
	}

	@Operation(summary = "회고 목록 조회")
	@GetMapping
	public ResponseEntity<?> getRetros(
		HttpServletRequest request,
		@RequestParam Long retroProjectId,
		@RequestParam(required = false) Long retroFolderId
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		List<RetroListResponseDto> response = retroService.getRetros(userId, retroProjectId, retroFolderId);
		return ResponseEntity.ok(ApiResult.of("회고 목록 조회 성공", response));
	}

	@Operation(summary = "회고 상세 조회")
	@GetMapping("/{retroId}")
	public ResponseEntity<?> getRetro(
		HttpServletRequest request,
		@PathVariable Long retroId
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		RetroDetailResponseDto response = retroService.getRetro(userId, retroId);
		return ResponseEntity.ok(ApiResult.of("회고 상세 조회 성공", response));
	}

	@Operation(summary = "회고 내용 수정")
	@PatchMapping("/{retroId}")
	public ResponseEntity<?> updateRetro(
		HttpServletRequest request,
		@PathVariable Long retroId,
		@RequestBody @Valid RetroUpdateRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		RetroUpdateResponseDto response = retroService.updateRetro(userId, retroId, dto);
		return ResponseEntity.ok(ApiResult.of("회고 수정 성공", response));
	}

	@Operation(summary = "회고 삭제")
	@DeleteMapping("/{retroId}")
	public ResponseEntity<?> deleteRetro(
		HttpServletRequest request,
		@PathVariable Long retroId
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		retroService.deleteRetro(userId, retroId);
		return ResponseEntity.ok(ApiResult.message("회고 삭제 성공"));
	}
}
