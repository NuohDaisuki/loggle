package com.loggle.backend.domain.devlog.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "리포트 소스 데이터")
public class SourceDataDto {

	@Schema(description = "추가 맥락 정보 요약")
	private String additionalContext;

	@Schema(description = "전체 커밋 변경 개수")
	private int totalChanges;

	@Schema(description = "필터링 후 의미있는 변경 개수")
	private int filteredChanges;
}
