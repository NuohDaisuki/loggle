package com.loggle.backend.domain.retroproject.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.retroproject.dto.RetroMemberDto;
import com.loggle.backend.domain.retroproject.entity.RetroMemberId;
import com.loggle.backend.domain.retroproject.service.RetroMemberService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@Tag(name = "RetroMember", description = "회고 프로젝트 팀원 관련 API")
@RestController
@RequestMapping("/api/v1/retro-members")
@RequiredArgsConstructor
public class RetroMemberController {

	private final RetroMemberService retroMemberService;

	@Operation(summary = "회고 프로젝트 팀원 추가", description = "회고 프로젝트에 팀원을 추가합니다. 팀장만 팀원을 추가할 수 있습니다.")
	@PostMapping("/{memberId}")
	public ResponseEntity<?> addMember(
		@Parameter(description = "회고 프로젝트 ID", required = true) @PathVariable Long retroProjectId,
		@Parameter(description = "회고 팀원 ID", required = true) @RequestBody RetroMemberId retroMemberId,
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId
	) {
		retroMemberService.addMember(userId, retroProjectId, retroMemberId, false);
		return ResponseEntity.ok(ApiResult.message("팀원 추가 성공"));
	}

	@Operation(summary = "회고 프로젝트 팀원 목록 조회", description = "회고 프로젝트에 소속된 팀원 전체 목록을 조회합니다.")
	@GetMapping
	public ResponseEntity<?> getMemberList(
		@Parameter(description = "회고 프로젝트 ID", required = true) @PathVariable Long retroProjectId
	) {
		List<RetroMemberDto> result = retroMemberService.getMemberList(retroProjectId);
		return ResponseEntity.ok(ApiResult.of("팀원 목록 조회 성공", result));
	}

	@Operation(summary = "회고 프로젝트 팀원 권한 수정", description = "회고 프로젝트 팀장의 여부를 수정합니다. 팀장만 권한 수정 가능합니다.")
	@PatchMapping("/{memberId}")
	public ResponseEntity<?> updateMember(
		@Parameter(description = "회고 프로젝트 ID", required = true) @PathVariable Long retroProjectId,
		@Parameter(description = "회고 팀원 ID", required = true) @RequestBody RetroMemberId retroMemberId,
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId
	) {
		retroMemberService.updateMember(retroProjectId, retroMemberId);
		return ResponseEntity.ok(ApiResult.message("팀원 권한 수정 성공"));
	}

	@Operation(summary = "회고 프로젝트 팀원 삭제", description = "회고 프로젝트에서 특정 팀원을 삭제합니다. 팀장만 팀원을 삭제할 수 있습니다.")
	@DeleteMapping("/{memberId}")
	public ResponseEntity<?> removeMember(
		@Parameter(description = "회고 프로젝트 ID", required = true) @PathVariable Long retroProjectId,
		@Parameter(description = "회고 팀원 ID", required = true) @RequestBody RetroMemberId retroMemberId,
		@Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId
	) {
		retroMemberService.removeMember(retroProjectId, retroMemberId);
		return ResponseEntity.ok(ApiResult.message("팀원 삭제 성공"));
	}
}
