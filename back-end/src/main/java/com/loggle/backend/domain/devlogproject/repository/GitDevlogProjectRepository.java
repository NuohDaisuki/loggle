package com.loggle.backend.domain.devlogproject.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.loggle.backend.domain.devlogproject.entity.GitDevlogProject;
import com.loggle.backend.domain.devlogproject.entity.GitDevlogProjectId;

@Repository
public interface GitDevlogProjectRepository extends JpaRepository<GitDevlogProject, GitDevlogProjectId> {
	void deleteByDevlogProject_DevlogProjectId(Long projectId);

	List<GitDevlogProject> findByDevlogProject_DevlogProjectId(Long projectId);
}
