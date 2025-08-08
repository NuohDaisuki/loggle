package com.loggle.backend.domain.devlogproject.mapper;

import com.loggle.backend.domain.devlogproject.dto.DevlogProjectResponseDto;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;

public class DevlogProjectMapper {

	public static DevlogProjectResponseDto toDto(DevlogProject project, boolean isWrittenToday) {
		return DevlogProjectResponseDto.builder()
			.devlogProjectId(project.getDevlogProjectId())
			.title(project.getTitle())
			.description(project.getDescription())
			.lastDevlogAt(project.getLastDevlogAt())
			.lastCommitAt(project.getLastCommitAt())
			.createdAt(project.getCreatedAt())
			.updatedAt(project.getUpdatedAt())
			.isWrittenToday(isWrittenToday)
			.repositories(project.getRepositories())
			.build();
	}
}
