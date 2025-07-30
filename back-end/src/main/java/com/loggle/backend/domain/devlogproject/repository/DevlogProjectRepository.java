package com.loggle.backend.domain.devlogproject.repository;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.user.entity.User;

public interface DevlogProjectRepository extends JpaRepository<DevlogProject, Long> {

	List<DevlogProject> findAllByUser(User user);

	List<DevlogProject> findByUserAndNameContainingIgnoreCase(User user, String keyword, Sort sortOption);

	List<DevlogProject> findByUser(User user, Sort sortOption);
}