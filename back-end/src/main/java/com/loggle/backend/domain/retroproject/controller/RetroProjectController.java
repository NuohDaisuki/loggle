package com.loggle.backend.domain.retroproject.controller;

import java.io.IOException;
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
import com.loggle.backend.domain.retroproject.dto.RetroProjectPermissionResponseDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectRequestDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectResponseDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectUpdateDto;
import com.loggle.backend.domain.retroproject.service.RetroProjectService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "RetroProject", description = "회고 프로젝트 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/retro-projects")
public class RetroProjectController {

	private final RetroProjectService retroProjectService;
	private final JwtTokenProvider jwtTokenProvider;

	@PostMapping
	@Operation(summary = "회고 프로젝트 생성", description = "사용자가 새로운 회고 프로젝트를 생성합니다.")
	public ResponseEntity<?> createRetroProject(
		HttpServletRequest request,
		@RequestBody @Valid RetroProjectRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		retroProjectService.create(userId, dto);
		return ResponseEntity.ok(ApiResult.message("회고 프로젝트 생성 성공"));
	}

	@SecurityRequirement(name = "CookieAuth")
	@PostMapping("/{retroProjectId}/invite")
	@Operation(summary = "회고 프로젝트 팀원 초대 링크 생성", description = "관리자가 해당 회고 프로젝트에 대한 초대 링크를 생성합니다.")
	public ResponseEntity<?> createInviteLink(HttpServletRequest request, @PathVariable Long retroProjectId) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long ownerId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));
		String inviteUrl = retroProjectService.generateInviteLink(retroProjectId, ownerId);
		return ResponseEntity.ok(ApiResult.of("초대 링크 생성 성공", inviteUrl));
	}

	@SecurityRequirement(name = "CookieAuth")
	@PostMapping("/invite")
	@Operation(summary = "회고 프로젝트 팀원 추가", description = "초대 링크를 통해 들어온 팀원을 추가하고 팀 회고 프로젝트로 이동합니다.")
	public ResponseEntity<?> handleInvite(
		HttpServletRequest request,
		HttpServletResponse response,
		@Parameter(description = "초대 토큰") @RequestParam String inviteToken
	) throws IOException {
		// 사용자 정보 추출
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));
		// 팀원 추가
		Long retroProjectId = retroProjectService.insertMember(inviteToken, userId, response);
		return ResponseEntity.ok(ApiResult.of("팀원 추가 완료", retroProjectId));
	}

	@GetMapping
	@Operation(summary = "회고 프로젝트 전체 조회", description = "사용자의 모든 회고를 최신순으로 조회합니다.")
	public ResponseEntity<?> getAllRetroProjects(
		HttpServletRequest request,
		@Parameter(description = "정렬 방식 (desc-최신순 또는 asc-오래된순), 기본값: desc") @RequestParam(defaultValue = "desc") String sort,
		@Parameter(description = "프로젝트 이름 검색 키워드") @RequestParam(required = false) String keyword
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		List<RetroProjectResponseDto> response = retroProjectService.getAll(userId, sort, keyword);
		return ResponseEntity.ok(ApiResult.of("회고 프로젝트 목록 조회 성공", response));
	}

	// @GetMapping("/isTeam")
	// @Operation(summary = "개인 / 팀 회고 프로젝트 전체 조회", description = "사용자의 개인 / 팀 모든 회고를 최신순으로 조회합니다.")
	// public ResponseEntity<?> getAllRetroProjectsTeam(
	//         @Parameter(description = "사용자 ID", required = true) HttpServletRequest request,
	//         @Parameter(description = "팀 여부", required = true) @RequestParam Boolean isTeam,
	//         @Parameter(description = "정렬 방식 (desc-최신순 또는 asc-오래된순), 기본값: desc") @RequestParam(defaultValue = "desc") String sort,
	//         @Parameter(description = "프로젝트 이름 검색 키워드") @RequestParam(required = false) String keyword
	// ) {
	//     List<RetroProjectResponseDto> response = retroProjectService.getAllByType(userId, isTeam, sort, keyword);
	//     return ResponseEntity.ok(ApiResult.of("회고 프로젝트 개인/팀 목록 조회 성공", response));
	// }

	@Operation(summary = "회고 프로젝트 상세 조회", description = "지정한 회고 프로젝트 ID로 상세 정보를 조회합니다.")
	@GetMapping("/{retroProjectId}")
	public ResponseEntity<?> getRetroProject(
		@Parameter(description = "회고 프로젝트 ID", required = true) @PathVariable Long retroProjectId,
		HttpServletRequest request
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		RetroProjectResponseDto response = retroProjectService.getById(userId, retroProjectId);
		return ResponseEntity.ok(ApiResult.of("회고 프로젝트 상세 목록 조회 성공", response));
	}

	@Operation(summary = "회고 프로젝트 권한 조회",
		description = "현재 로그인 사용자의 회고 프로젝트 권한 플래그를 조회합니다.")
	@GetMapping("/{retroProjectId}/permissions")
	public ResponseEntity<?> getPermissions(
		@PathVariable Long retroProjectId,
		HttpServletRequest request
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		RetroProjectPermissionResponseDto data = retroProjectService.getPermissions(userId, retroProjectId);
		return ResponseEntity.ok(ApiResult.of("회고 프로젝트 권한 조회 성공", data));
	}

	@Operation(summary = "회고 프로젝트 수정", description = "회고 프로젝트의 제목과 내용을 수정합니다. 관리자만 수정 가능합니다.")
	@PutMapping("/{retroProjectId}")
	public ResponseEntity<?> updateProject(
		@Parameter(description = "프로젝트 ID", required = true) @PathVariable Long retroProjectId,
		HttpServletRequest request,
		@Valid @RequestBody RetroProjectUpdateDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		retroProjectService.update(userId, retroProjectId, dto);
		return ResponseEntity.ok(ApiResult.message("개발일지 프로젝트 수정 성공"));
	}

	@Operation(summary = "회고 프로젝트 삭제", description = "지정한 프로젝트 ID의 회고 프로젝트를 삭제합니다. 관리자만 삭제 가능합니다.")
	@DeleteMapping("/{retroProjectId}")
	public ResponseEntity<?> deleteProject(
		@Parameter(description = "프로젝트 ID", required = true) @PathVariable Long retroProjectId,
		HttpServletRequest request
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		retroProjectService.delete(userId, retroProjectId);
		return ResponseEntity.ok(ApiResult.message("회고 프로젝트 삭제 성공"));
	}
}
