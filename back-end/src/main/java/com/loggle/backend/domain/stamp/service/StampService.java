package com.loggle.backend.domain.stamp.service;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.stamp.dto.StampResponseDto;
import com.loggle.backend.domain.stamp.dto.StampStatisticsDto;
import com.loggle.backend.domain.stamp.entity.Stamp;
import com.loggle.backend.domain.stamp.mapper.StampMapper;
import com.loggle.backend.domain.stamp.repository.StampRepository;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class StampService {

	private final EntityValidator validator;
	private final StampRepository stampRepository;

	// 특정 사용자의 모든 도장 조회 (달력 전체)
	@Transactional(readOnly = true)
	public List<StampResponseDto> getAllStamps(Long userId) {
		User user = validator.validateUser(userId);

		List<Stamp> stamps = stampRepository.findAllByUserOrderByCreatedAtDesc(user);

		return StampMapper.toDtoList(stamps);
	}

	// 특정 사용자의 특정 년의 월 도장 조회
	@Transactional(readOnly = true)
	public List<StampResponseDto> getStampsByMonth(Long userId, int year, int month) {
		User user = validator.validateUser(userId);

		// java.time.YearMonth는 연도-월을 표현하는 객체
		YearMonth yearMonth = YearMonth.of(year, month);
		// 해당 월의 첫 날 00:00:00
		LocalDateTime startDate = yearMonth.atDay(1).atStartOfDay();
		// 해당 월의 마지막 날 23:59:59
		LocalDateTime endDate = yearMonth.atEndOfMonth().atTime(23, 59, 59);

		// 해당 유저가 해당 기간에 찍은 도장 리스트 조회
		List<Stamp> stamps = stampRepository.findByUserAndDateRange(user, startDate, endDate);

		return StampMapper.toDtoList(stamps);
	}

	// 특정 사용자의 특정 년 도장 조회
	@Transactional(readOnly = true)
	public List<StampResponseDto> getStampsByYear(Long userId, int year) {
		User user = validator.validateUser(userId);

		// 해당 연도의 1월 1일 00:00:00
		LocalDateTime startDate = LocalDateTime.of(year, 1, 1, 0, 0, 0);
		// 해당 연도의 12월 31일 23:59:59
		LocalDateTime endDate = LocalDateTime.of(year, 12, 31, 23, 59, 59);

		List<Stamp> stamps = stampRepository.findByUserAndDateRange(user, startDate, endDate);

		return StampMapper.toDtoList(stamps);
	}

	// 도장 통계 조회 (총 개수, 이번 달, 이번 년)
	@Transactional(readOnly = true)
	public StampStatisticsDto getStampStatistics(Long userId) {
		User user = validator.validateUser(userId);

		// 총 도장 개수
		Long totalCount = stampRepository.countByUser(user);

		// 이번 달 도장 개수
		YearMonth currentMonth = YearMonth.now();
		LocalDateTime monthStart = currentMonth.atDay(1).atStartOfDay();
		LocalDateTime monthEnd = currentMonth.atEndOfMonth().atTime(23, 59, 59);
		Long currentMonthCount = stampRepository.countByUserAndDateRange(user, monthStart, monthEnd);

		// 이번 년 도장 개수
		int currentYear = LocalDateTime.now().getYear();
		LocalDateTime yearStart = LocalDateTime.of(currentYear, 1, 1, 0, 0, 0);
		LocalDateTime yearEnd = LocalDateTime.of(currentYear, 12, 31, 23, 59, 59);
		Long currentYearCount = stampRepository.countByUserAndDateRange(user, yearStart, yearEnd);

		return StampMapper.toStatisticsDto(totalCount, currentMonthCount, currentYearCount);
	}
}
