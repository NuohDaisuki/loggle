package com.loggle.backend.domain.stamp.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "도장 통계")
public class StampStatisticsDto {

	@Schema(description = "총 도장 개수", example = "45")
	private Long totalCount;

	@Schema(description = "이번 달 도장 개수", example = "12")
	private Long currentMonthCount;

	@Schema(description = "이번 년 도장 개수", example = "45")
	private Long currentYearCount;
}