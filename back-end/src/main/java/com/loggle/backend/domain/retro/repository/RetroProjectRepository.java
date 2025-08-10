package com.loggle.backend.domain.retro.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.retro.entity.RetroProject;
import com.loggle.backend.domain.user.entity.User;

public interface RetroProjectRepository extends JpaRepository<RetroProject, Long> {
	List<RetroProject> findByUser(User user);
}