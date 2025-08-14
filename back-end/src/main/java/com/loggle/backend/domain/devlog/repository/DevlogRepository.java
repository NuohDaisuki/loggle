package com.loggle.backend.domain.devlog.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.user.entity.User;

public interface DevlogRepository extends JpaRepository<Devlog, Long> {

	List<Devlog> findAllByUserUserId(Long userId);

	List<Devlog> findAllByDevlogProject(DevlogProject project);

	boolean existsByDevlogProjectAndCreatedAtBetween(
		DevlogProject project,
		LocalDateTime startOfDay,
		LocalDateTime endOfDay
	);

	Optional<Devlog> findTopByDevlogProjectOrderByCreatedAtDesc(DevlogProject project);

	// 특정 사용자가 소유한 개발일지들을 ID 목록으로 조회합니다.
	List<Devlog> findByDevlogIdInAndUser(List<Long> devlogIds, User user);

	List<Devlog> findAllByDevlogProjectDevlogProjectId(Long projectId);

}