package com.loggle.backend.domain.devlog.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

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
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "Devlog", description = "개발일지 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/devlogs")
public class DevlogController {

	private final DevlogService devlogService;

	@Operation(summary = "개발일지 AI 요약/질문 생성 (휘발성)")
	@PostMapping("/ai-preview")
	public ResponseEntity<?> generatePreview(
		@RequestHeader("X-User-Id") Long userId,
		@RequestBody @Valid DevlogAIPreviewRequestDto dto
	) {
		DevlogAIPreviewResponseDto response = devlogService.generatePreview(userId, dto);
		return ResponseEntity.ok(ApiResult.of("개발일지 생성 및 AI 요약/질문 완료", response));
	}

	@Operation(summary = "개발일지 질문 한 개 추가 생성")
	@PostMapping("/questions")
	public ResponseEntity<?> generateQuestion(
		@RequestHeader("X-User-Id") Long userId,
		@RequestBody @Valid DevlogAIQuestionRequestDto dto
	) {
		DevlogAIQuestionResponseDto response = devlogService.generateQuestion(userId, dto);
		return ResponseEntity.ok(ApiResult.of("질문 한개 생성 성공", response));
	}

	@Operation(summary = "개발일지 저장/등록")
	@PostMapping
	public ResponseEntity<?> createDevlog(
		@RequestHeader("X-User-Id") Long userId,
		@RequestBody @Valid DevlogCreateRequestDto dto
	) {
		devlogService.createDevlog(userId, dto);
		return ResponseEntity.ok(ApiResult.message("개발일지 저장/등록 성공"));
	}

	// ISO.DATE는 날짜 포맷을 yyyy-MM-dd 형식으로 받겠다
	@Operation(summary = "개발일지 목록 조회")
	@GetMapping
	public ResponseEntity<?> getDevlogs(
		@RequestHeader("X-User-Id") Long userId,
		@RequestParam(required = false) Long projectId,
		@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
		@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
		@RequestParam(required = false) String keyword,
		@RequestParam(defaultValue = "desc") String sort
	) {
		List<DevlogResponseDto> response = devlogService.getAllDevlogs(userId, projectId, keyword, sort);
		return ResponseEntity.ok(ApiResult.of("개발일지 목록 조회 성공", response));
	}

	@Operation(summary = "개발일지 상세 조회")
	@GetMapping("/{devlogId}")
	public ResponseEntity<?> getDevlog(
		@PathVariable Long devlogId,
		@RequestHeader("X-User-Id") Long userId
	) {
		DevlogDetailResponseDto response = devlogService.getDevlog(userId, devlogId);
		return ResponseEntity.ok(ApiResult.of("개발일지 조회 성공", response));
	}

	@Operation(summary = "개발일지 수정")
	@PutMapping("/{devlogId}")
	public ResponseEntity<?> updateDevlog(
		@PathVariable Long devlogId,
		@RequestHeader("X-User-Id") Long userId,
		@RequestBody @Valid DevlogUpdateRequestDto dto
	) {
		var resultDto = devlogService.updateDevlog(userId, devlogId, dto);
		DevlogUpdateResponseDto response = new DevlogUpdateResponseDto(resultDto.getDevlogProjectId(),
			resultDto.getDevlogId());

		return ResponseEntity.ok(ApiResult.of("개발일지 수정 성공", response));
	}

	@Operation(summary = "개발일지 삭제")
	@DeleteMapping("/{devlogId}")
	public ResponseEntity<?> deleteDevlog(
		@PathVariable Long devlogId,
		@RequestHeader("X-User-Id") Long userId
	) {
		devlogService.deleteDevlog(userId, devlogId);
		return ResponseEntity.ok(ApiResult.message("개발일지 삭제 성공"));
	}

}
