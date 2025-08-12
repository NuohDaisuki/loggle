package com.loggle.backend.domain.devlogproject.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.commit.entity.Commit;
import com.loggle.backend.domain.commit.repository.CommitRepository;
import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.repository.DevlogRepository;
import com.loggle.backend.domain.devlog.repository.DevlogTagRepository;
import com.loggle.backend.domain.devlogproject.dto.DevlogProjectRequestDto;
import com.loggle.backend.domain.devlogproject.dto.DevlogProjectResponseDto;
import com.loggle.backend.domain.devlogproject.dto.RepoInfoDto;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.devlogproject.mapper.DevlogProjectMapper;
import com.loggle.backend.domain.devlogproject.repository.DevlogProjectRepository;
import com.loggle.backend.domain.favorite.repository.FavoriteRepository;
import com.loggle.backend.domain.stamp.repository.StampRepository;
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

	private final DevlogRepository devlogRepository;
	private final StampRepository stampRepository;
	private final DevlogTagRepository devlogTagRepository;
	private final CommitRepository commitRepository;
	private final FavoriteRepository favoriteRepository;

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

	private boolean isWrittenToday(DevlogProject project) {
		LocalDate today = LocalDate.now();
		LocalDateTime startOfDay = today.atStartOfDay();  // OffsetDateTime 대신 LocalDateTime
		LocalDateTime endOfDay = today.atTime(23, 59, 59, 999999999);  // OffsetDateTime 대신 LocalDateTime

		return devlogRepository.existsByDevlogProjectAndCreatedAtBetween(
			project, startOfDay, endOfDay
		);
	}

	public DevlogProjectResponseDto update(Long userId, Long projectId, DevlogProjectRequestDto request) {
		User user = entityValidator.validateUser(userId);
		DevlogProject project = entityValidator.validateDevlogProject(projectId);
		entityValidator.validateDevlogProjectOwnership(project, user);

		List<RepoInfoDto> repoInfoDtos = request.getRepositories().stream()
			.map(dto -> new RepoInfoDto(dto.getType(), dto.getUrl()))
			.collect(Collectors.toList());

		project.update(request.getTitle(), request.getDescription(), repoInfoDtos);

		gitDevlogProjectAsyncService.relinkGitTokensToProject(projectId, repoInfoDtos, userId);

		// 수정 후 응답으로 반환
		return DevlogProjectMapper.toDto(project, false); // 여기서는 isWrittenToday 필요 없음
	}

	public void delete(Long userId, Long projectId) {
		User user = entityValidator.validateUser(userId);
		DevlogProject project = entityValidator.validateDevlogProject(projectId);
		entityValidator.validateDevlogProjectOwnership(project, user);

		deleteAllProjectDataSync(project);

		gitDevlogProjectAsyncService.deleteGitDevlogProjects(projectId);
		devlogProjectRepository.delete(project);
	}

	// DevlogService의 deleteDevlog 함수 재활용
	private void deleteAllProjectDataSync(DevlogProject project) {
		// 1. 해당 프로젝트의 모든 개발일지 조회
		List<Devlog> devlogs = devlogRepository.findAllByDevlogProject(project);

		if (!devlogs.isEmpty()) {
			favoriteRepository.deleteAllByDevlogIn(devlogs);

			// 2. 스탬프 벌크 삭제 (기존 JPA 메서드)
			stampRepository.deleteAllByDevlogIn(devlogs);

			// 3. 개발일지-태그 연결 벌크 삭제 (기존 JPA 메서드)
			devlogTagRepository.deleteAllByDevlogIn(devlogs);

			// 4. 개발일지 벌크 삭제
			devlogRepository.deleteAll(devlogs);
		}

		// 커밋 삭제 (프로젝트와 직접 연관, 개발일지와는 독립적)
		List<Commit> commits = commitRepository.findAllByDevlogProject(project);
		if (!commits.isEmpty()) {
			commitRepository.deleteAll(commits);
		}
	}
}
