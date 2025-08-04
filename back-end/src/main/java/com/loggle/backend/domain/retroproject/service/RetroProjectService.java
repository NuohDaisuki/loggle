package com.loggle.backend.domain.retroproject.service;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.retroproject.dto.RetroProjectRequestDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectResponseDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectUpdateDto;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.domain.retroproject.mapper.RetroProjectMapper;
import com.loggle.backend.domain.retroproject.repository.RetroProjectRepository;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class RetroProjectService {

	private final EntityValidator entityValidator;
	private final RetroProjectMapper retroProjectMapper;
	private final RetroProjectRepository retroProjectRepository;

	public void create(Long userId, RetroProjectRequestDto request) {
		User owner = entityValidator.validateUser(userId);
		RetroProject retroProject = RetroProject.create(
			owner,
			request.getName(),
			request.getDescription(),
			request.getIsTeam()
		);
		retroProjectRepository.save(retroProject);
	}

	@Transactional(readOnly = true)
	public List<RetroProjectResponseDto> getAll(Long userId, String sort, String keyword) {
		User user = entityValidator.validateUser(userId);

		Sort.Direction direction = Sort.Direction.DESC;
		if ("asc".equalsIgnoreCase(sort)) {
			direction = Sort.Direction.ASC;
		}

		Sort sortOption = Sort.by(direction, "createdAt");

		List<RetroProject> retroProjects;
		if (keyword != null && !keyword.isBlank()) {
			// 키워드 검색 + 정렬
			retroProjects = retroProjectRepository.findByUserAndNameContainingIgnoreCase(user.getUserId(), keyword,
				sortOption);
		} else {
			// 전체 조회 + 정렬
			retroProjects = retroProjectRepository.findByUser(user.getUserId(), sortOption);
		}

		return retroProjectMapper.toDtoList(retroProjects);
	}

	public List<RetroProjectResponseDto> getAllByType(Long userId, boolean isTeam, String sort, String keyword) {
		User user = entityValidator.validateUser(userId);

		List<RetroProject> projects;
		if (isTeam) {
			projects = retroProjectRepository.findTeamProjects(user.getUserId());
		} else {
			projects = retroProjectRepository.findByOwnerUserIdAndIsTeamFalse(user.getUserId());
		}

		Stream<RetroProject> stream = projects.stream();

		if (keyword != null && !keyword.isBlank()) {
			stream = stream.filter(p -> p.getName().toLowerCase().contains(keyword.toLowerCase()));
		}

		if ("asc".equalsIgnoreCase(sort)) {
			stream = stream.sorted(Comparator.comparing(RetroProject::getCreatedAt));
		} else {
			stream = stream.sorted(Comparator.comparing(RetroProject::getCreatedAt).reversed());
		}

		return retroProjectMapper.toDtoList(stream.toList());
	}

	public RetroProjectResponseDto getById(Long userId, Long retroProjectId) {
		User user = entityValidator.validateUser(userId);
		RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
		entityValidator.validateRetroProjectOwnership(retroProject, user);
		return retroProjectMapper.toDto(retroProject);
	}

	public void update(Long userId, Long retroProjectId, RetroProjectUpdateDto request) {
		User user = entityValidator.validateUser(userId);
		RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
		entityValidator.validateRetroProjectOwnership(retroProject, user);

		retroProject.update(request.getName(), request.getDescription());
	}

	public void delete(Long userId, Long retroProjectId) {
		User user = entityValidator.validateUser(userId);
		RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
		entityValidator.validateRetroProjectOwnership(retroProject, user);
		retroProjectRepository.delete(retroProject);
	}
}
