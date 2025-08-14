package com.loggle.backend.domain.devlog.dto;

import java.time.OffsetDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "커밋 선택용 요약 정보")
public class CommitSelectionDto {
	@Schema(description = "커밋 해시")
	private String commitHash;

	@Schema(description = "커밋 메시지")
	private String message;

	@Schema(description = "커밋 날짜")
	private OffsetDateTime commitDate;

	@Schema(description = "레포지토리 이름")
	private String repositoryName;

	@Schema(description = "변경 파일 수")
	private int changedFilesCount;

	@Schema(description = "AI 프리뷰에 사용되었는지 여부")
	private boolean isUsed;
}