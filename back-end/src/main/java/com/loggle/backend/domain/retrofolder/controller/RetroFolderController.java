package com.loggle.backend.domain.retrofolder.controller;

import com.loggle.backend.domain.retrofolder.dto.RetroFolderCreateRequestDto;
import com.loggle.backend.domain.retrofolder.dto.RetroFolderDetailDto;
import com.loggle.backend.domain.retrofolder.dto.RetroFolderResponseDto;
import com.loggle.backend.domain.retrofolder.dto.RetroFolderUpdateDto;
import com.loggle.backend.domain.retrofolder.service.RetroFolderService;
import com.loggle.backend.global.util.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "RetroFolder", description = "회고 폴더 관련 API")
@RestController
@RequestMapping("/api/v1/retro-folders")
@RequiredArgsConstructor
public class RetroFolderController {

    private final RetroFolderService retroFolderService;

    @Operation(summary = "회고 폴더 생성", description = "회고 폴더 생성")
    @PostMapping
    public ResponseEntity<?> createFolder(
            @Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody RetroFolderCreateRequestDto request
    ) {
        retroFolderService.create(userId, request);
        return ResponseEntity.ok(ApiResult.message("회고 폴더 생성 완료"));
    }

    @Operation(summary = "회고 폴더 목록 조회", description = "해당 회고 프로젝트의 회고 폴더 리스트 조회")
    @GetMapping
    public ResponseEntity<?> getAllFolders(
            @Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
            @Parameter(description = "회고 프로젝트 ID", required = true) @RequestParam Long retroProjectId,
            @Parameter(description = "정렬 방식 (desc-최신순 또는 asc-오래된순), 기본값: desc") @RequestParam(defaultValue = "desc") String sort,
            @Parameter(description = "프로젝트 이름 검색 키워드") @RequestParam(required = false) String keyword
    ) {
        List<RetroFolderResponseDto> response = retroFolderService.getAll(userId, retroProjectId, sort, keyword);
        return ResponseEntity.ok(ApiResult.of("회고 폴더 목록 조회 완료", response));
    }

    @Operation(summary = "회고 폴더 상세 조회", description = "지정한 회고 폴더 ID로 상세 정보 조회")
    @GetMapping("/{retroFolderId}")
    public ResponseEntity<?> getFolder(
            @Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
            @Parameter(description = "회고 폴더 ID", required = true) @PathVariable Long retroFolderId
    ) {
        RetroFolderDetailDto response = retroFolderService.getById(userId, retroFolderId);
        return ResponseEntity.ok(ApiResult.of("회고 폴더 상세 조회 완료", response));
    }

    @Operation(summary = "회고 폴더 수정", description = "회고 폴더의 제목, 설명, 템플릿 수정")
    @PutMapping("/{retroFolderId}")
    public ResponseEntity<?> updateFolder(
            @Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
            @Parameter(description = "회고 폴더 ID", required = true) @PathVariable Long retroFolderId,
            @Valid @RequestBody RetroFolderUpdateDto request
    ) {
        retroFolderService.update(userId, retroFolderId, request);
        return ResponseEntity.ok(ApiResult.message("회고 폴더 수정 완료"));
    }

    @Operation(summary = "회고 폴더 삭제", description = "회고 폴더 삭제")
    @DeleteMapping("/{retroFolderId}")
    public ResponseEntity<?> deleteFolder(
            @Parameter(description = "사용자 ID", required = true) @RequestHeader("X-User-Id") Long userId,
            @Parameter(description = "회고 폴더 ID", required = true) @PathVariable Long retroFolderId
    ) {
        retroFolderService.delete(userId, retroFolderId);
        return ResponseEntity.ok(ApiResult.message("회고 폴더 삭제 완료"));
    }
}
