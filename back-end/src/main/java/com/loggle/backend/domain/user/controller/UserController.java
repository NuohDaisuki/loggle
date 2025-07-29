package com.loggle.backend.domain.user.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.user.dto.UserCreateRequestDto;
import com.loggle.backend.domain.user.dto.UserResponseDto;
import com.loggle.backend.domain.user.dto.UserUpdateRequestDto;
import com.loggle.backend.domain.user.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "User", description = "사용자 정보 관련 API")
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

	private final UserService userService;

	@Operation(summary = "회원 정보 등록", description = "최초 로그인 후 사용자 정보를 등록합니다.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "회원 정보 등록 성공"),
		@ApiResponse(responseCode = "400", description = "잘못된 요청"),
		@ApiResponse(responseCode = "500", description = "서버 오류")
	})
	@PostMapping
	public ResponseEntity<UserResponseDto> registerUser(@Valid @RequestBody UserCreateRequestDto requestDto) {
		return ResponseEntity.ok(userService.createUser(requestDto));
	}

	@Operation(summary = "회원 정보 조회", description = "현재 로그인한 사용자의 정보를 조회합니다.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "회원 정보 조회 성공"),
		@ApiResponse(responseCode = "401", description = "인증 실패"),
		@ApiResponse(responseCode = "500", description = "서버 오류")
	})
	@GetMapping
	public ResponseEntity<UserResponseDto> getMyInfo(
		@Parameter(description = "사용자 ID", required = true)
		@RequestHeader("X-User-Id") Long userId
	) {
		return ResponseEntity.ok(userService.getMyUserInfo(userId));
	}

	@Operation(summary = "회원 정보 수정", description = "닉네임 또는 프로필 정보를 수정합니다.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "회원 정보 수정 성공"),
		@ApiResponse(responseCode = "400", description = "잘못된 요청"),
		@ApiResponse(responseCode = "500", description = "서버 오류")
	})
	@PatchMapping
	public ResponseEntity<UserResponseDto> updateUser(
		@Parameter(description = "사용자 ID", required = true)
		@RequestHeader("X-User-Id") Long userId,
		@Valid @RequestBody UserUpdateRequestDto requestDto
	) {
		return ResponseEntity.ok(userService.updateUser(userId, requestDto));
	}

	@Operation(summary = "회원 탈퇴", description = "사용자 계정을 삭제합니다.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "회원 삭제 성공"),
		@ApiResponse(responseCode = "400", description = "잘못된 요청"),
		@ApiResponse(responseCode = "500", description = "서버 오류")
	})
	@DeleteMapping
	public ResponseEntity<String> deleteUser(
		@Parameter(description = "사용자 ID", required = true)
		@RequestHeader("X-User-Id") Long userId
	) {
		userService.deleteUser(userId);
		return ResponseEntity.ok("회원 삭제 성공");
	}
}
