package com.loggle.backend.domain.retromember.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.retromember.dto.RetroMemberDto;
import com.loggle.backend.domain.retromember.entity.RetroMemberId;
import com.loggle.backend.domain.retromember.service.RetroMemberService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@Tag(name = "RetroMember", description = "회고 프로젝트 팀원 관련 API")
@RestController
@RequestMapping("/api/v1/retro-members")
@RequiredArgsConstructor
public class RetroMemberController {

	private final RetroMemberService retroMemberService;

	private final JwtTokenProvider jwtTokenProvider;

	@Operation(summary = "회고 프로젝트 팀원 목록 조회", description = "회고 프로젝트에 소속된 팀원 전체 목록을 조회합니다.")
	@GetMapping
	public ResponseEntity<?> getMemberList(
		@Parameter(description = "회고 프로젝트 ID", required = true) @RequestParam Long retroProjectId
	) {
		List<RetroMemberDto> result = retroMemberService.getMemberList(retroProjectId);
		return ResponseEntity.ok(ApiResult.of("팀원 목록 조회 성공", result));
	}

	@Operation(summary = "회고 프로젝트 관리자 변경", description = "회고 프로젝트의 관리자를 변경합니다. 팀장만 권한 수정 가능합니다.")
	@PatchMapping("/{memberId}")
	public ResponseEntity<?> updateMember(
		@Parameter(description = "회고 프로젝트 ID", required = true) @RequestParam Long retroProjectId,
		@Parameter(description = "회고 팀원 ID", required = true) @PathVariable RetroMemberId memberId,
		HttpServletRequest request
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		retroMemberService.updateMember(retroProjectId, memberId, userId);

		return ResponseEntity.ok(ApiResult.message("관리자 변경 성공"));
	}

	@Operation(summary = "회고 프로젝트 팀원 삭제", description = "회고 프로젝트에서 특정 팀원을 삭제합니다. 팀장만 팀원을 삭제할 수 있습니다.")
	@DeleteMapping("{memberId}")
	public ResponseEntity<?> removeMember(
		@Parameter(description = "회고 프로젝트 ID", required = true) @RequestParam Long retroProjectId,
		@Parameter(description = "회고 팀원 ID", required = true) @PathVariable RetroMemberId memberId,
		HttpServletRequest request
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));
		
		retroMemberService.removeMember(retroProjectId, memberId, userId);
		return ResponseEntity.ok(ApiResult.message("팀원 삭제 성공"));
	}
}
