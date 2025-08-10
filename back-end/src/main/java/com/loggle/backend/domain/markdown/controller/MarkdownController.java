package com.loggle.backend.domain.markdown.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.loggle.backend.domain.markdown.dto.MarkdownRequestDto;
import com.loggle.backend.domain.markdown.dto.MarkdownResponseDto;
import com.loggle.backend.domain.markdown.service.MarkdownService;
import com.loggle.backend.global.util.ApiResult;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/markdown")
public class MarkdownController {

	private final MarkdownService markdownService;

	@PostMapping
	public ResponseEntity<ApiResult<MarkdownResponseDto>> generateMarkdown(
		@RequestBody @Valid MarkdownRequestDto request,
		@RequestHeader("X-User-Id") Long userId
	) {
		MarkdownResponseDto markdown = markdownService.generateMarkdown(request, userId);
		return ResponseEntity.ok(ApiResult.of("마크다운 생성 성공", markdown));
	}
}