package com.loggle.backend.domain.stamp.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.stamp.entity.Stamp;
import com.loggle.backend.domain.user.entity.User;

@Repository
public interface StampRepository extends JpaRepository<Stamp, Long> {

	// 특정 사용자의 모든 도장 조회 (달력용)
	List<Stamp> findAllByUserOrderByCreatedAtDesc(User user);

	// 특정 사용자의 특정 기간 도장 조회 (월별/년별 필터링)
	@Query("SELECT s FROM Stamp s WHERE s.user = :user AND s.createdAt BETWEEN :startDate AND :endDate ORDER BY s.createdAt DESC")
	List<Stamp> findByUserAndDateRange(@Param("user") User user,
		@Param("startDate") LocalDateTime startDate,
		@Param("endDate") LocalDateTime endDate);

	// 특정 사용자의 도장 총 개수
	Long countByUser(User user);

	// 특정 사용자의 특정 기간 도장 개수
	@Query("SELECT COUNT(s) FROM Stamp s WHERE s.user = :user AND s.createdAt BETWEEN :startDate AND :endDate")
	Long countByUserAndDateRange(@Param("user") User user,
		@Param("startDate") LocalDateTime startDate,
		@Param("endDate") LocalDateTime endDate);

	// 해당 개발일지 스탬프 삭제
	void deleteByDevlog(Devlog devlog);

	void deleteAllByDevlogIn(List<Devlog> devlogs); // 프로젝트 벌크 삭제
}