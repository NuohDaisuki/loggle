package com.loggle.backend.domain.retroproject.mapper;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.loggle.backend.domain.retroproject.dto.RetroProjectResponseDto;
import com.loggle.backend.domain.retroproject.entity.RetroProject;

@Component
public class RetroProjectMapper {

	public RetroProjectResponseDto toDto(RetroProject retroProject) {
		return RetroProjectResponseDto.builder()
			.retroProjectId(retroProject.getRetroProjectId())
			.ownerId(retroProject.getOwner().getUserId())
			.title(retroProject.getTitle())
			.description(retroProject.getDescription())
			.isTeam(retroProject.getIsTeam())
			.build();
	}

	public List<RetroProjectResponseDto> toDtoList(List<RetroProject> retroProjects) {
		return retroProjects.stream().map(this::toDto).collect(Collectors.toList());
	}
}
