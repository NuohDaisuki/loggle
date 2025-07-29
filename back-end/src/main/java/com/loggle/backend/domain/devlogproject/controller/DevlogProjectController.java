package com.loggle.backend.domain.devlogproject.controller;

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

import com.loggle.backend.domain.devlogproject.dto.DevlogProjectCreateRequestDto;
import com.loggle.backend.domain.devlogproject.dto.DevlogProjectResponseDto;
import com.loggle.backend.domain.devlogproject.service.DevlogProjectService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "DevlogProject", description = "개발일지 프로젝트 관련 API")
@RestController
@RequestMapping("/api/v1/devlog-projects")
@RequiredArgsConstructor
public class DevlogProjectController {

	private final DevlogProjectService devlogProjectService;

	@Operation(summary = "개발일지 프로젝트 생성", description = "사용자가 새로운 개발일지 프로젝트를 생성합니다. Git 레포지토리 목록을 포함합니다.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "개발일지 프로젝트 생성 성공"),
		@ApiResponse(responseCode = "400", description = "잘못된 요청"),
		@ApiResponse(responseCode = "500", description = "서버 오류")
	})
	@PostMapping
	public ResponseEntity<?> createProject(
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
		@Valid @RequestBody DevlogProjectCreateRequestDto request
	) {
		devlogProjectService.create(userId, request);
		// Todo. 생성 성공 후 리턴 DATA가 필요한가?
		return ResponseEntity.ok(ApiResult.message("개발일지 프로젝트 생성 성공"));
	}

	@Operation(summary = "개발일지 프로젝트 목록 조회", description = "사용자가 생성한 모든 개발일지 프로젝트를 최신순으로 조회합니다.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "개발일지 프로젝트 목록 조회 성공"),
		@ApiResponse(responseCode = "401", description = "인증 실패"),
		@ApiResponse(responseCode = "500", description = "서버 오류")
	})
	@GetMapping
	public ResponseEntity<?> getAllProjects(
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
		@Parameter(description = "정렬 방식 (desc-최신순 또는 asc-오래된순), 기본값: desc") @RequestParam(defaultValue = "desc") String sort,
		@Parameter(description = "프로젝트 이름 검색 키워드") @RequestParam(required = false) String keyword
	) {
		List<DevlogProjectResponseDto> response = devlogProjectService.getAll(userId, sort, keyword);
		return ResponseEntity.ok(ApiResult.of("개발일지 프로젝트 목록 조회 성공", response));
	}

	@Operation(summary = "개발일지 프로젝트 상세 조회", description = "지정한 프로젝트 ID로 상세 정보를 조회합니다.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "개발일지 프로젝트 상세 조회 성공"),
		@ApiResponse(responseCode = "404", description = "프로젝트를 찾을 수 없음"),
		@ApiResponse(responseCode = "500", description = "서버 오류")
	})
	@GetMapping("/{projectId}")
	public ResponseEntity<?> getProject(
		@Parameter(description = "프로젝트 ID", required = true) @PathVariable Long projectId,
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId
	) {
		DevlogProjectResponseDto response = devlogProjectService.getById(userId, projectId);
		return ResponseEntity.ok(ApiResult.of("개발일지 프로젝트 상세 조회 성공", response));
	}

	@Operation(summary = "개발일지 프로젝트 수정", description = "프로젝트의 이름, 설명, 레포지토리 목록을 수정합니다. 전체 데이터를 보내야 합니다.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "개발일지 프로젝트 수정 성공"),
		@ApiResponse(responseCode = "404", description = "프로젝트를 찾을 수 없음"),
		@ApiResponse(responseCode = "500", description = "서버 오류")
	})
	@PutMapping("/{projectId}")
	public ResponseEntity<?> updateProject(
		@Parameter(description = "프로젝트 ID", required = true) @PathVariable Long projectId,
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
		@Valid @RequestBody DevlogProjectCreateRequestDto request
	) {
		// Todo. 수정 성공 후 리턴 DATA가 필요한가?
		devlogProjectService.update(userId, projectId, request);
		return ResponseEntity.ok(ApiResult.message("개발일지 프로젝트 수정 성공"));
	}

	@Operation(summary = "개발일지 프로젝트 삭제", description = "지정한 프로젝트 ID의 개발일지 프로젝트를 삭제합니다.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "개발일지 프로젝트 삭제 성공"),
		@ApiResponse(responseCode = "404", description = "프로젝트를 찾을 수 없음"),
		@ApiResponse(responseCode = "500", description = "서버 오류")
	})
	@DeleteMapping("/{projectId}")
	public ResponseEntity<?> deleteProject(
		@Parameter(description = "프로젝트 ID", required = true) @PathVariable Long projectId,
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId
	) {
		devlogProjectService.delete(userId, projectId);
		return ResponseEntity.ok(ApiResult.message("개발일지 프로젝트 삭제 성공"));
	}
}
