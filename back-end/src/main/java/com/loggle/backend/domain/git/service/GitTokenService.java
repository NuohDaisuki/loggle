package com.loggle.backend.domain.git.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.devlogproject.repository.GitDevlogProjectRepository;
import com.loggle.backend.domain.git.dto.GitTokenRequestDto;
import com.loggle.backend.domain.git.dto.GitTokenResponseDto;
import com.loggle.backend.domain.git.entity.GitToken;
import com.loggle.backend.domain.git.repository.GitTokenRepository;
import com.loggle.backend.domain.git.type.GitType;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class GitTokenService {

	private final GitTokenRepository gitTokenRepository;
	private final GitDevlogProjectRepository gitDevlogProjectRepository;
	private final EntityValidator entityValidator;

	// 깃 토큰 Create 메서드
	public void create(Long userId, GitTokenRequestDto request) {
		User user = entityValidator.validateUser(userId);

		// 깃 토큰이 이미 존재하는지 검증
		String accessToken = request.getAccessToken();
		entityValidator.validateDuplicateAccessToken(accessToken, user);

		GitToken gitToken = GitToken.create(
			request.getType(),
			request.getAccessToken(),
			user
		);

		gitTokenRepository.save(gitToken);
	}

	// 깃 토큰 Read 메서드 (전체)
	@Transactional(readOnly = true)
	public List<GitTokenResponseDto> getAll(Long userId) {
		User user = entityValidator.validateUser(userId);

		return gitTokenRepository.findAllByUser(user).stream()
			.map(GitTokenResponseDto::from)
			.toList();
	}

	// 깃 토큰 Read 메서드 (타입별)
	public List<GitTokenResponseDto> getByType(Long userId, GitType type) {
		User user = entityValidator.validateUser(userId);

		return gitTokenRepository.findAllByUserAndType(user, type).stream()
			.map(GitTokenResponseDto::from)
			.toList();
	}

	// 깃 토큰 Update 메서드
	public void update(Long userId, Long tokenId, GitTokenRequestDto dto) {
		User user = entityValidator.validateUser(userId);
		GitToken token = entityValidator.validateTokenIdAndUser(tokenId, user);

		token.update(dto.getType(), dto.getAccessToken());
	}

	// 깃 토큰 Delete 메서드
	public void delete(Long userId, Long tokenId) {
		User user = entityValidator.validateUser(userId);
		GitToken token = entityValidator.validateTokenIdAndUser(tokenId, user);

		// 1. 해당 토큰을 참조하는 모든 GitDevlogProject 연결 삭제
		gitDevlogProjectRepository.deleteByGitToken_TokenId(tokenId);

		// 2. GitToken 삭제
		gitTokenRepository.delete(token);
	}
}
