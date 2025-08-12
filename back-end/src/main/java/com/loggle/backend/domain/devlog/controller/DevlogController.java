package com.loggle.backend.domain.devlog.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.devlog.dto.CommitListForSelectionResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIPreviewRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIPreviewResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIQuestionRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIQuestionResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogCreateRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogDetailResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogUpdateRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogUpdateResponseDto;
import com.loggle.backend.domain.devlog.service.DevlogService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "Devlog", description = "개발일지 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/devlogs")
public class DevlogController {

	private final DevlogService devlogService;
	private final JwtTokenProvider jwtTokenProvider;

	@Operation(summary = "개발일지 생성용 커밋 목록 조회")
	@GetMapping("/commits/selection")
	public ResponseEntity<?> getCommitsForSelection(
		HttpServletRequest request,
		@RequestParam Long devlogProjectId
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		CommitListForSelectionResponseDto response = devlogService.getCommitsForSelection(userId, devlogProjectId);
		return ResponseEntity.ok(ApiResult.of("커밋 목록 조회 성공", response));
	}

	@Operation(summary = "개발일지 AI 요약/질문 생성 (휘발성)")
	@PostMapping("/ai-preview")
	public ResponseEntity<?> generatePreview(
		HttpServletRequest request,
		@RequestBody @Valid DevlogAIPreviewRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		DevlogAIPreviewResponseDto response = devlogService.generatePreview(userId, dto);
		return ResponseEntity.ok(ApiResult.of("개발일지 생성 및 AI 요약/질문 완료", response));
	}

	@Operation(summary = "개발일지 질문 한 개 추가 생성")
	@PostMapping("/questions")
	public ResponseEntity<?> generateQuestion(
		HttpServletRequest request,
		@RequestBody @Valid DevlogAIQuestionRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		DevlogAIQuestionResponseDto response = devlogService.generateQuestion(userId, dto);
		return ResponseEntity.ok(ApiResult.of("질문 한개 생성 성공", response));
	}

	@Operation(summary = "개발일지 저장/등록")
	@PostMapping
	public ResponseEntity<?> createDevlog(
		HttpServletRequest request,
		@RequestBody @Valid DevlogCreateRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		devlogService.createDevlog(userId, dto);
		return ResponseEntity.ok(ApiResult.message("개발일지 저장/등록 성공"));
	}

	// ISO.DATE는 날짜 포맷을 yyyy-MM-dd 형식으로 받겠다
	@Operation(summary = "개발일지 목록 조회")
	@GetMapping
	public ResponseEntity<?> getDevlogs(
		HttpServletRequest request,
		@RequestParam(required = false) Long projectId,
		@RequestParam(required = false) String keyword,
		@RequestParam(defaultValue = "desc") String sort
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		List<DevlogResponseDto> response = devlogService.getAllDevlogs(userId, projectId, keyword, sort);
		return ResponseEntity.ok(ApiResult.of("개발일지 목록 조회 성공", response));
	}

	@Operation(summary = "개발일지 상세 조회")
	@GetMapping("/{devlogId}")
	public ResponseEntity<?> getDevlog(HttpServletRequest request, @PathVariable Long devlogId) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		DevlogDetailResponseDto response = devlogService.getDevlog(userId, devlogId);
		return ResponseEntity.ok(ApiResult.of("개발일지 조회 성공", response));
	}

	@Operation(summary = "개발일지 수정")
	@PutMapping("/{devlogId}")
	public ResponseEntity<?> updateDevlog(
		HttpServletRequest request,
		@PathVariable Long devlogId,
		@RequestBody @Valid DevlogUpdateRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		DevlogResponseDto resultDto = devlogService.updateDevlog(userId, devlogId, dto);
		DevlogUpdateResponseDto response = new DevlogUpdateResponseDto(resultDto.getDevlogProjectId(),
			resultDto.getDevlogId());

		return ResponseEntity.ok(ApiResult.of("개발일지 수정 성공", response));
	}

	@Operation(summary = "개발일지 삭제")
	@DeleteMapping("/{devlogId}")
	public ResponseEntity<?> deleteDevlog(HttpServletRequest request, @PathVariable Long devlogId) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		devlogService.deleteDevlog(userId, devlogId);
		return ResponseEntity.ok(ApiResult.message("개발일지 삭제 성공"));
	}

}
