package com.loggle.backend.domain.devlog.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.devlog.entity.Devlog;

public interface DevlogRepository extends JpaRepository<Devlog, Long> {

	List<Devlog> findAllByUserUserId(Long userId);
}