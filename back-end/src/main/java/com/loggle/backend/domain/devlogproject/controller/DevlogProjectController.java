package com.loggle.backend.domain.devlogproject.controller;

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
import com.loggle.backend.domain.devlogproject.dto.DevlogProjectRequestDto;
import com.loggle.backend.domain.devlogproject.dto.DevlogProjectResponseDto;
import com.loggle.backend.domain.devlogproject.dto.DevlogProjectUpdateResponseDto;
import com.loggle.backend.domain.devlogproject.service.DevlogProjectService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "DevlogProject", description = "개발일지 프로젝트 관련 API")
@RestController
@RequestMapping("/api/v1/devlog-projects")
@RequiredArgsConstructor
public class DevlogProjectController {

	private final DevlogProjectService devlogProjectService;
	private final JwtTokenProvider jwtTokenProvider;

	@Operation(summary = "개발일지 프로젝트 생성", description = "사용자가 새로운 개발일지 프로젝트를 생성합니다. Git 레포지토리 목록을 포함합니다.")
	@PostMapping
	public ResponseEntity<?> createProject(
		HttpServletRequest request,
		@Valid @RequestBody DevlogProjectRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		devlogProjectService.create(userId, dto);
		return ResponseEntity.ok(ApiResult.message("개발일지 프로젝트 생성 성공"));
	}

	@Operation(summary = "개발일지 프로젝트 목록 조회", description = "사용자가 생성한 모든 개발일지 프로젝트를 최신순으로 조회합니다.")
	@GetMapping
	public ResponseEntity<?> getAllProjects(
		HttpServletRequest request,
		@Parameter(description = "정렬 방식 (desc-최신순 또는 asc-오래된순), 기본값: desc") @RequestParam(defaultValue = "desc") String sort,
		@Parameter(description = "프로젝트 이름 검색 키워드") @RequestParam(required = false) String keyword
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		List<DevlogProjectResponseDto> response = devlogProjectService.getAll(userId, sort, keyword);
		return ResponseEntity.ok(ApiResult.of("개발일지 프로젝트 목록 조회 성공", response));
	}

	@Operation(summary = "개발일지 프로젝트 상세 조회", description = "지정한 프로젝트 ID로 상세 정보를 조회합니다.")
	@GetMapping("/{projectId}")
	public ResponseEntity<?> getProject(
		@Parameter(description = "프로젝트 ID", required = true) @PathVariable Long projectId,
		HttpServletRequest request
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		DevlogProjectResponseDto response = devlogProjectService.getById(userId, projectId);
		return ResponseEntity.ok(ApiResult.of("개발일지 프로젝트 상세 조회 성공", response));
	}

	@Operation(summary = "개발일지 프로젝트 수정", description = "프로젝트의 이름, 설명, 레포지토리 목록을 수정합니다. 전체 데이터를 보내야 합니다.")
	@PutMapping("/{projectId}")
	public ResponseEntity<?> updateProject(
		@Parameter(description = "프로젝트 ID", required = true) @PathVariable Long projectId,
		HttpServletRequest request,
		@Valid @RequestBody DevlogProjectRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		DevlogProjectResponseDto resultDto = devlogProjectService.update(userId, projectId, dto);
		DevlogProjectUpdateResponseDto response = new DevlogProjectUpdateResponseDto(resultDto.getDevlogProjectId());

		return ResponseEntity.ok(ApiResult.of("개발일지 프로젝트 수정 성공", response));
	}

	@Operation(summary = "개발일지 프로젝트 삭제", description = "지정한 프로젝트 ID의 개발일지 프로젝트를 삭제합니다.")
	@DeleteMapping("/{projectId}")
	public ResponseEntity<?> deleteProject(
		@Parameter(description = "프로젝트 ID", required = true) @PathVariable Long projectId,
		HttpServletRequest request
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		devlogProjectService.delete(userId, projectId);
		return ResponseEntity.ok(ApiResult.message("개발일지 프로젝트 삭제 성공"));
	}
}
