package com.loggle.backend.domain.devlogproject.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.devlogproject.dto.DevlogProjectRequestDto;
import com.loggle.backend.domain.devlogproject.dto.DevlogProjectResponseDto;
import com.loggle.backend.domain.devlogproject.dto.RepoInfoDto;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.devlogproject.mapper.DevlogProjectMapper;
import com.loggle.backend.domain.devlogproject.repository.DevlogProjectRepository;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional // 기본: create/update/delete (쓰기, 삭제)
public class DevlogProjectService {

	private final DevlogProjectRepository devlogProjectRepository;
	private final GitDevlogProjectAsyncService gitDevlogProjectAsyncService;
	private final EntityValidator entityValidator;

	public void create(Long userId, DevlogProjectRequestDto request) {
		User user = entityValidator.validateUser(userId);

		List<RepoInfoDto> repoInfoDtos = request.getRepositories().stream()
			.map(dto -> new RepoInfoDto(dto.getType(), dto.getUrl()))
			.collect(Collectors.toList());

		DevlogProject project = DevlogProject.create(
			request.getTitle(),
			request.getDescription(),
			user,
			repoInfoDtos
		);

		devlogProjectRepository.save(project);

		gitDevlogProjectAsyncService.linkGitTokensToProject(project.getDevlogProjectId(), repoInfoDtos, userId);
	}

	@Transactional(readOnly = true)
	public List<DevlogProjectResponseDto> getAll(Long userId, String sort, String keyword) {
		User user = entityValidator.validateUser(userId);

		// Sort는 Spring Data의 정렬 기준을 나타내는 객체
		/*
		 Sort.Direction 이란?
		 정렬 기준을 지정할 때 사용하는 열거형(Enum)
		 = sort 파라미터 (asc 또는 desc)를 받아 createdAt 기준 정렬 방향 결정
		*/
		// 1. 정렬 방향 설정 (기본값은 desc)
		Sort.Direction direction = Sort.Direction.DESC;
		if ("asc".equalsIgnoreCase(sort)) {
			direction = Sort.Direction.ASC;
		}

		Sort sortOption = Sort.by(direction, "createdAt");

		// 2. 키워드가 있을 경우 name LIKE 검색, 없으면 전체 조회
		// db 조회 후 데이터 들어갈 변수
		List<DevlogProject> projects;
		if (keyword != null && !keyword.isBlank()) {
			// 키워드 검색 + 정렬
			projects = devlogProjectRepository.findByUserAndTitleContainingIgnoreCase(user, keyword, sortOption);
		} else {
			// 전체 조회 + 정렬
			projects = devlogProjectRepository.findByUser(user, sortOption);
		}

		return projects
			.stream()
			.map(project -> DevlogProjectMapper.toDto(project, isWrittenToday(project)))
			.collect(Collectors.toList());
	}

	@Transactional(readOnly = true)
	public DevlogProjectResponseDto getById(Long userId, Long projectId) {
		User user = entityValidator.validateUser(userId);
		DevlogProject project = entityValidator.validateDevlogProject(projectId);
		entityValidator.validateDevlogProjectOwnership(project, user);

		return DevlogProjectMapper.toDto(project, isWrittenToday(project));
	}

	// TODO: 개발일지 도메인 연동 후 실제 로직 구현 필요
	private boolean isWrittenToday(DevlogProject project) {
		// 현재는 개발일지 도메인이 없으므로 임시 false 반환
		// TODO: devlogRepository.existsByProjectAndDate(project, LocalDate.now()) 등으로 구현
		return false;
	}

	public void update(Long userId, Long projectId, DevlogProjectRequestDto request) {
		User user = entityValidator.validateUser(userId);
		DevlogProject project = entityValidator.validateDevlogProject(projectId);
		entityValidator.validateDevlogProjectOwnership(project, user);

		List<RepoInfoDto> repoInfoDtos = request.getRepositories().stream()
			.map(dto -> new RepoInfoDto(dto.getType(), dto.getUrl()))
			.collect(Collectors.toList());

		project.update(request.getTitle(), request.getDescription(), repoInfoDtos);

		gitDevlogProjectAsyncService.relinkGitTokensToProject(projectId, repoInfoDtos, userId);
	}

	public void delete(Long userId, Long projectId) {
		User user = entityValidator.validateUser(userId);
		DevlogProject project = entityValidator.validateDevlogProject(projectId);
		entityValidator.validateDevlogProjectOwnership(project, user);

		gitDevlogProjectAsyncService.deleteGitDevlogProjects(projectId);
		devlogProjectRepository.delete(project);
	}

}
