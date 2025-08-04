package com.loggle.backend.domain.auth.controller;

import com.loggle.backend.domain.auth.dto.UserLoginRequestDto;
import com.loggle.backend.domain.auth.dto.UserLoginResponseDto;
import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.auth.service.AuthService;
import com.loggle.backend.global.util.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Auth", description = "인증 관련 API")
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtTokenProvider jwtTokenProvider;

    @Operation(summary = "회원가입", description = "소셜 로그인 후 추가 정보 입력을 통한 회원가입")
    @PostMapping("/signup")
    public ResponseEntity<?> signUp(@Valid @RequestBody UserLoginRequestDto request) {
        authService.signUp(request);
        return ResponseEntity.ok(ApiResult.message("회원가입 성공"));
    }

    @SecurityRequirement(name = "CookieAuth")
    @Operation(summary = "로그아웃", description = "RefreshToken 삭제 및 AccessToken 쿠키 제거")
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) {
        authService.logout(request, response);
        return ResponseEntity.ok(ApiResult.message("로그아웃 성공"));
    }

    @SecurityRequirement(name = "CookieAuth")
    @Operation(summary = "AccessToken 재발급", description = "RefreshToken을 이용하여 새로운 AccessToken을 발급")
    @PostMapping("/reissue")
    public ResponseEntity<?> reissueToken(HttpServletRequest request, HttpServletResponse response) {
        UserLoginResponseDto dto = authService.reissueAccessToken(request, response);
        return ResponseEntity.ok(ApiResult.of("AccessToken 재발급 완료", dto));
    }

    @SecurityRequirement(name = "CookieAuth")
    @Operation(summary = "AccessToken 유효성 검사", description = "AccessToken이 유효한지 검증")
    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(HttpServletRequest request) {
        String token = jwtTokenProvider.extractTokenFromCookie(request);
        boolean isValid = jwtTokenProvider.validateToken(token);
        return ResponseEntity.ok(ApiResult.of("AccessToken 유효성 검사 결과", isValid));
    }
}
