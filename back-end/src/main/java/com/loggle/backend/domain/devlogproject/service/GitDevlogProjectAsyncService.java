package com.loggle.backend.domain.devlogproject.service;

import java.util.List;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.devlogproject.dto.RepoInfoDto;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.devlogproject.entity.GitDevlogProject;
import com.loggle.backend.domain.devlogproject.repository.GitDevlogProjectRepository;
import com.loggle.backend.domain.git.entity.GitToken;
import com.loggle.backend.domain.git.repository.GitTokenRepository;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GitDevlogProjectAsyncService {

	private final EntityValidator entityValidator;
	private final GitTokenRepository gitTokenRepository;
	private final GitDevlogProjectRepository gitDevlogProjectRepository;

	@Async
	@Transactional
	public void linkGitTokensToProject(Long projectId, List<RepoInfoDto> repoInfoDtos, Long userId) {
		User user = entityValidator.validateUser(userId);
		DevlogProject project = entityValidator.validateDevlogProject(projectId);
		List<GitToken> tokens = gitTokenRepository.findAllByUser(user);

		saveGitDevlogProjects(project, repoInfoDtos, tokens);
	}

	@Async
	@Transactional
	public void relinkGitTokensToProject(Long projectId, List<RepoInfoDto> repoInfoDtos, Long userId) {
		// 1. 기존 연결 삭제 (별도 트랜잭션)
		deleteGitDevlogProjectsSync(projectId);

		// 2. 새로운 연결 생성
		User user = entityValidator.validateUser(userId);
		DevlogProject project = entityValidator.validateDevlogProject(projectId);
		List<GitToken> tokens = gitTokenRepository.findAllByUser(user);

		deleteGitDevlogProjects(projectId);
		saveGitDevlogProjects(project, repoInfoDtos, tokens);
	}

	@Transactional(propagation = Propagation.REQUIRES_NEW)
	public void deleteGitDevlogProjectsSync(Long projectId) {
		gitDevlogProjectRepository.deleteByDevlogProject_DevlogProjectId(projectId);
	}

	private void saveGitDevlogProjects(DevlogProject project, List<RepoInfoDto> repoInfoDtos, List<GitToken> tokens) {
		for (RepoInfoDto repo : repoInfoDtos) {
			GitToken matched = tokens.stream()
				.filter(t -> t.getType() == repo.getType())
				.findFirst()
				.orElseThrow(() -> new IllegalArgumentException("해당 타입 토큰 없음: " + repo.getType()));

			GitDevlogProject link = GitDevlogProject.create(project, matched);
			gitDevlogProjectRepository.save(link);
		}
	}

	public void deleteGitDevlogProjects(Long projectId) {
		gitDevlogProjectRepository.deleteByDevlogProject_DevlogProjectId(projectId);
	}
}
