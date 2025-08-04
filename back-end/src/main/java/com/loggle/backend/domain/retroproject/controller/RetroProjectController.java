package com.loggle.backend.domain.retroproject.controller;

import java.util.List;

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

import com.loggle.backend.domain.retroproject.dto.RetroProjectRequestDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectResponseDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectUpdateDto;
import com.loggle.backend.domain.retroproject.service.RetroProjectService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "RetroProject", description = "회고 프로젝트 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/retro-projects")
public class RetroProjectController {

	private final RetroProjectService retroProjectService;

	@PostMapping
	@Operation(summary = "회고 프로젝트 생성", description = "사용자가 새로운 회고 프로젝트를 생성합니다.")
	public ResponseEntity<?> createRetroProject(
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
		@RequestBody @Valid RetroProjectRequestDto request
	) {
		retroProjectService.create(userId, request);
		return ResponseEntity.ok(ApiResult.message("회고 프로젝트 생성 성공"));
	}

	@GetMapping
	@Operation(summary = "회고 프로젝트 전체 조회", description = "사용자의 모든 회고를 최신순으로 조회합니다.")
	public ResponseEntity<?> getAllRetroProjects(
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
		@Parameter(description = "정렬 방식 (desc-최신순 또는 asc-오래된순), 기본값: desc") @RequestParam(defaultValue = "desc") String sort,
		@Parameter(description = "프로젝트 이름 검색 키워드") @RequestParam(required = false) String keyword
	) {
		List<RetroProjectResponseDto> response = retroProjectService.getAll(userId, sort, keyword);
		return ResponseEntity.ok(ApiResult.of("회고 프로젝트 목록 조회 성공", response));
	}

	@GetMapping("/isTeam")
	@Operation(summary = "개인 / 팀 회고 프로젝트 전체 조회", description = "사용자의 개인 / 팀 모든 회고를 최신순으로 조회합니다.")
	public ResponseEntity<?> getAllRetroProjectsTeam(
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
		@Parameter(description = "팀 여부", required = true) @RequestParam Boolean isTeam,
		@Parameter(description = "정렬 방식 (desc-최신순 또는 asc-오래된순), 기본값: desc") @RequestParam(defaultValue = "desc") String sort,
		@Parameter(description = "프로젝트 이름 검색 키워드") @RequestParam(required = false) String keyword
	) {
		List<RetroProjectResponseDto> response = retroProjectService.getAllByType(userId, isTeam, sort, keyword);
		return ResponseEntity.ok(ApiResult.of("회고 프로젝트 개인/팀 목록 조회 성공", response));
	}

	@Operation(summary = "회고 프로젝트 상세 조회", description = "지정한 회고 프로젝트 ID로 상세 정보를 조회합니다.")
	@GetMapping("/{retroProjectId}")
	public ResponseEntity<?> getRetroProject(
		@Parameter(description = "회고 프로젝트 ID", required = true) @PathVariable Long retroProjectId,
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId
	) {
		RetroProjectResponseDto response = retroProjectService.getById(userId, retroProjectId);
		return ResponseEntity.ok(ApiResult.of("회고 프로젝트 상세 목록 조회 성공", response));
	}

	@Operation(summary = "회고 프로젝트 수정", description = "회고 프로젝트의 제목과 내용을 수정합니다. 관리자만 수정 가능합니다.")
	@PutMapping("/{projectId}")
	public ResponseEntity<?> updateProject(
		@Parameter(description = "프로젝트 ID", required = true) @PathVariable Long projectId,
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
		@Valid @RequestBody RetroProjectUpdateDto request
	) {
		retroProjectService.update(userId, projectId, request);
		return ResponseEntity.ok(ApiResult.message("개발일지 프로젝트 수정 성공"));
	}

	@Operation(summary = "회고 프로젝트 삭제", description = "지정한 프로젝트 ID의 회고 프로젝트를 삭제합니다. 관리자만 삭제 가능합니다.")
	@DeleteMapping("/{projectId}")
	public ResponseEntity<?> deleteProject(
		@Parameter(description = "프로젝트 ID", required = true) @PathVariable Long projectId,
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId
	) {
		retroProjectService.delete(userId, projectId);
		return ResponseEntity.ok(ApiResult.message("회고 프로젝트 삭제 성공"));
	}
}
