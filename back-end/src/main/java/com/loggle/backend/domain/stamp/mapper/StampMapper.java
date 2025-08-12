package com.loggle.backend.domain.stamp.mapper;

import java.util.List;

import com.loggle.backend.domain.stamp.dto.StampResponseDto;
import com.loggle.backend.domain.stamp.dto.StampStatisticsDto;
import com.loggle.backend.domain.stamp.entity.Stamp;

public class StampMapper {

	public static StampResponseDto toDto(Stamp stamp) {
		return StampResponseDto.builder()
			.stampId(stamp.getStampId())
			.devlogId(stamp.getDevlog().getDevlogId())
			.devlogTitle(stamp.getDevlog().getTitle())
			.createdAt(stamp.getCreatedAt())
			.build();
	}

	public static List<StampResponseDto> toDtoList(List<Stamp> stamps) {
		return stamps.stream()
			.map(StampMapper::toDto)
			.toList();
	}

	public static StampStatisticsDto toStatisticsDto(Long totalCount, Long currentMonthCount, Long currentYearCount) {
		return StampStatisticsDto.builder()
			.totalCount(totalCount)
			.currentMonthCount(currentMonthCount)
			.currentYearCount(currentYearCount)
			.build();
	}
}
