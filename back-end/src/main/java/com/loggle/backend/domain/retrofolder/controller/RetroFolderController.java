package com.loggle.backend.domain.retrofolder.controller;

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
import com.loggle.backend.domain.retrofolder.dto.RetroFolderCreateRequestDto;
import com.loggle.backend.domain.retrofolder.dto.RetroFolderDetailDto;
import com.loggle.backend.domain.retrofolder.dto.RetroFolderResponseDto;
import com.loggle.backend.domain.retrofolder.dto.RetroFolderUpdateDto;
import com.loggle.backend.domain.retrofolder.service.RetroFolderService;
import com.loggle.backend.global.util.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "RetroFolder", description = "회고 폴더 관련 API")
@RestController
@RequestMapping("/api/v1/retro-folders")
@RequiredArgsConstructor
public class RetroFolderController {

	private final RetroFolderService retroFolderService;
	private final JwtTokenProvider jwtTokenProvider;

	@Operation(summary = "회고 폴더 생성", description = "회고 폴더 생성")
	@PostMapping
	public ResponseEntity<?> createFolder(
		HttpServletRequest request,
		@Valid @RequestBody RetroFolderCreateRequestDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		retroFolderService.create(userId, dto);
		return ResponseEntity.ok(ApiResult.message("회고 폴더 생성 완료"));
	}

	@Operation(summary = "회고 폴더 목록 조회", description = "해당 회고 프로젝트의 회고 폴더 리스트 조회")
	@GetMapping
	public ResponseEntity<?> getAllFolders(
		HttpServletRequest request,
		@Parameter(description = "회고 프로젝트 ID", required = true) @RequestParam Long retroProjectId,
		@Parameter(description = "정렬 방식 (desc-최신순 또는 asc-오래된순), 기본값: desc") @RequestParam(defaultValue = "desc") String sort,
		@Parameter(description = "프로젝트 이름 검색 키워드") @RequestParam(required = false) String keyword
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		List<RetroFolderResponseDto> response = retroFolderService.getAll(userId, retroProjectId, sort, keyword);
		return ResponseEntity.ok(ApiResult.of("회고 폴더 목록 조회 완료", response));
	}

	@Operation(summary = "회고 폴더 상세 조회", description = "지정한 회고 폴더 ID로 상세 정보 조회")
	@GetMapping("/{retroFolderId}")
	public ResponseEntity<?> getFolder(
		HttpServletRequest request,
		@Parameter(description = "회고 폴더 ID", required = true) @PathVariable Long retroFolderId
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		RetroFolderDetailDto response = retroFolderService.getById(userId, retroFolderId);
		return ResponseEntity.ok(ApiResult.of("회고 폴더 상세 조회 완료", response));
	}

	@Operation(summary = "회고 폴더 수정", description = "회고 폴더의 제목, 설명, 템플릿 수정")
	@PutMapping("/{retroFolderId}")
	public ResponseEntity<?> updateFolder(
		HttpServletRequest request,
		@Parameter(description = "회고 폴더 ID", required = true) @PathVariable Long retroFolderId,
		@Valid @RequestBody RetroFolderUpdateDto dto
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		retroFolderService.update(userId, retroFolderId, dto);
		return ResponseEntity.ok(ApiResult.message("회고 폴더 수정 완료"));
	}

	@Operation(summary = "회고 폴더 삭제", description = "회고 폴더 삭제")
	@DeleteMapping("/{retroFolderId}")
	public ResponseEntity<?> deleteFolder(
		HttpServletRequest request,
		@Parameter(description = "회고 폴더 ID", required = true) @PathVariable Long retroFolderId
	) {
		String token = jwtTokenProvider.extractAccessTokenFromCookie(request);
		Long userId = Long.parseLong(jwtTokenProvider.getUserIdFromToken(token));

		retroFolderService.delete(userId, retroFolderId);
		return ResponseEntity.ok(ApiResult.message("회고 폴더 삭제 완료"));
	}
}
