package com.loggle.backend.domain.user.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.auth.service.AuthService;
import com.loggle.backend.domain.user.dto.UserResponseDto;
import com.loggle.backend.domain.user.dto.UserUpdateDto;
import com.loggle.backend.domain.user.service.UserService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "Users", description = "사용자 정보 관련 API")
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

	private final UserService userService;
	private final JwtTokenProvider jwtTokenProvider;
	private final AuthService authService;

	@SecurityRequirement(name = "CookieAuth")
	@Operation(summary = "회원 정보 조회", description = "현재 로그인한 사용자의 정보를 조회합니다.")
	@GetMapping
	public ResponseEntity<?> getMyInfo(HttpServletRequest request) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));
		UserResponseDto responseDto = userService.getMyUserInfo(userId);
		return ResponseEntity.ok(ApiResult.of("사용자 정보 조회 완료", responseDto));
	}

	@SecurityRequirement(name = "CookieAuth")
	@Operation(summary = "회원 정보 수정", description = "닉네임 또는 프로필 정보를 수정합니다.")
	@PatchMapping
	public ResponseEntity<?> updateUser(HttpServletRequest request, @Valid @RequestBody UserUpdateDto requestDto) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		userService.updateUser(userId, requestDto);
		return ResponseEntity.ok(ApiResult.message("회원 정보 수정 완료"));
	}

	@SecurityRequirement(name = "CookieAuth")
	@Operation(summary = "회원 탈퇴", description = "사용자 계정을 삭제합니다.")
	@DeleteMapping
	public ResponseEntity<?> deleteUser(HttpServletRequest request, HttpServletResponse response) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		userService.deleteUser(userId);

		return ResponseEntity.ok(ApiResult.message("회원 탈퇴 완료"));
	}
}
