package com.loggle.backend.domain.retro.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.retro.entity.RetroFolder;
import com.loggle.backend.domain.retro.entity.RetroProject;

public interface RetroFolderRepository extends JpaRepository<RetroFolder, Long> {
	List<RetroFolder> findByRetroProject(RetroProject retroProject);
}