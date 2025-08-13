package com.loggle.backend.domain.retroproject.mapper;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.loggle.backend.domain.retroproject.dto.RetroProjectPermissionResponseDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectResponseDto;
import com.loggle.backend.domain.retroproject.entity.RetroProject;

@Component
public class RetroProjectMapper {

	public RetroProjectResponseDto toDto(RetroProject retroProject) {
		return RetroProjectResponseDto.builder()
			.retroProjectId(retroProject.getRetroProjectId())
			.ownerId(retroProject.getOwner().getUserId())
			.title(retroProject.getTitle())
			.isTeam(retroProject.getIsTeam())
			.devlogProjectId(
				retroProject.getDevlogProject() != null
					? retroProject.getDevlogProject().getDevlogProjectId()
					: null
			)
			.createdAt(retroProject.getCreatedAt())
			.build();
	}

	public List<RetroProjectResponseDto> toDtoList(List<RetroProject> retroProjects) {
		return retroProjects.stream().map(this::toDto).collect(Collectors.toList());
	}

	public RetroProjectPermissionResponseDto personalOwner() {
		return RetroProjectPermissionResponseDto.builder()
			.isOwner(true)
			.canRead(true)
			.canManageProject(true)
			.canManageFolders(false) // 개인은 폴더 없음
			.canManageRetros(true)
			.build();
	}

	public RetroProjectPermissionResponseDto teamOwner() {
		return RetroProjectPermissionResponseDto.builder()
			.isOwner(true)
			.canRead(true)
			.canManageProject(true)
			.canManageFolders(true)
			.canManageRetros(true)
			.build();
	}

	public RetroProjectPermissionResponseDto teamMember() {
		return RetroProjectPermissionResponseDto.builder()
			.isOwner(false)
			.canRead(true)
			.canManageProject(false)
			.canManageFolders(false)
			.canManageRetros(true)
			.build();
	}

	public RetroProjectPermissionResponseDto viewer() {
		return RetroProjectPermissionResponseDto.builder()
			.isOwner(false)
			.canRead(true)   // 조회만 허용하려면 true, 완전 차단이면 false로 바꿔도 됨
			.canManageProject(false)
			.canManageFolders(false)
			.canManageRetros(false)
			.build();
	}

	public RetroProjectPermissionResponseDto forbidden() {
		return RetroProjectPermissionResponseDto.builder()
			.isOwner(false)
			.canRead(false)
			.canManageProject(false)
			.canManageFolders(false)
			.canManageRetros(false)
			.build();
	}
}
