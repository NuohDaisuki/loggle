package com.loggle.backend.domain.devlog.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;

public interface DevlogRepository extends JpaRepository<Devlog, Long> {

	List<Devlog> findAllByUserUserId(Long userId);

	List<Devlog> findAllByDevlogProject(DevlogProject project);

	boolean existsByDevlogProjectAndCreatedAtBetween(
		DevlogProject project,
		LocalDateTime startOfDay,
		LocalDateTime endOfDay
	);

	Optional<Devlog> findTopByDevlogProjectOrderByCreatedAtDesc(DevlogProject project);
}