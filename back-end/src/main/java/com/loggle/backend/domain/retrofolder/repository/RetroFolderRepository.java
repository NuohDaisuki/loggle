package com.loggle.backend.domain.retrofolder.repository;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.retrofolder.entity.RetroFolder;
import com.loggle.backend.domain.retroproject.entity.RetroProject;

public interface RetroFolderRepository extends JpaRepository<RetroFolder, Long> {
	List<RetroFolder> findByRetroProjectAndTitleContainingIgnoreCase(
		RetroProject retroProject,
		String keyword,
		Sort sortOption
	);

	List<RetroFolder> findByRetroProject(RetroProject project, Sort sortOption);

	// 특정 회고 프로젝트의 모든 폴더 삭제
	void deleteByRetroProject(RetroProject retroProject);
}
