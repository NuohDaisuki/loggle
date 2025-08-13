package com.loggle.backend.domain.devlog.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "커밋 목록 조회 응답")
public class CommitListForSelectionResponseDto {
	@Schema(description = "총 커밋 그룹 수")
	private int totalCommitGroups;

	@Schema(description = "커밋 그룹 목록 (중복 제거됨)")
	private List<CommitSelectionDto> commits;
}