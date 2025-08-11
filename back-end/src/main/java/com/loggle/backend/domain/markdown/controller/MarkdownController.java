package com.loggle.backend.domain.markdown.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.markdown.dto.MarkdownRequestDto;
import com.loggle.backend.domain.markdown.dto.MarkdownResponseDto;
import com.loggle.backend.domain.markdown.service.MarkdownService;
import com.loggle.backend.global.util.ApiResult;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/markdown")
public class MarkdownController {

	private final MarkdownService markdownService;
	private final JwtTokenProvider jwtTokenProvider;

	@PostMapping
	public ResponseEntity<ApiResult<MarkdownResponseDto>> generateMarkdown(
		@RequestBody @Valid MarkdownRequestDto dto,
		HttpServletRequest request
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		MarkdownResponseDto markdown = markdownService.generateMarkdown(dto, userId);
		return ResponseEntity.ok(ApiResult.of("마크다운 생성 성공", markdown));
	}
}