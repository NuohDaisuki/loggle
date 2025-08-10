package com.loggle.backend.domain.retrofolder.repository;

import com.loggle.backend.domain.retrofolder.entity.RetroFolder;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RetroFolderRepository extends JpaRepository<RetroFolder, Long> {
    List<RetroFolder> findByRetroProjectAndTitleContainingIgnoreCase(
            RetroProject retroProject,
            String keyword,
            Sort sortOption
    );

    List<RetroFolder> findByRetroProject(RetroProject project, Sort sortOption);
}
