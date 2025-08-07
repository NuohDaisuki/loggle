package com.loggle.backend.global.util;

import org.springframework.stereotype.Component;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.repository.DevlogRepository;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.devlogproject.repository.DevlogProjectRepository;
import com.loggle.backend.domain.git.entity.GitToken;
import com.loggle.backend.domain.git.repository.GitTokenRepository;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.domain.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class EntityValidator {

	private final UserRepository userRepository;
	private final DevlogProjectRepository devlogProjectRepository;
	private final DevlogRepository devlogRepository;
	private final GitTokenRepository gitTokenRepository;

	// 사용자 존재 여부 검증
	public User validateUser(long userId) {
		return userRepository.findById(userId)
			.orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다"));
	}

	// 개발일지 프로젝트 존재 여부 검증
	public DevlogProject validateDevlogProject(long devlogProjectId) {
		return devlogProjectRepository.findById(devlogProjectId)
			.orElseThrow(() -> new IllegalArgumentException("개발일지 프로젝트를 찾을 수 없습니다"));
	}

	// 개발일지 프로젝트 소유자 검증
	public void validateDevlogProjectOwnership(DevlogProject project, User user) {
		if (!project.getUser().equals(user)) {
			throw new IllegalArgumentException("사용자는 해당 개발일지 프로젝트의 권한이 없습니다");
		}
	}

	// 개발일지 프로젝트 존재 여부 검증
	public Devlog validateDevlog(long devlogId) {
		return devlogRepository.findById(devlogId)
			.orElseThrow(() -> new IllegalArgumentException("개발일지를 찾을 수 없습니다"));
	}

	// 개발일지 소유자 검증
	public void validateDevlogOwnership(Devlog devlog, User user) {
		if (!devlog.getUser().equals(user)) {
			throw new IllegalArgumentException("사용자는 해당 개발일지의 권한이 없습니다");
		}
	}

	// 깃 토큰 존재 및 소유자 검증
	public GitToken validateTokenIdAndUser(Long tokenId, User user) {
		return gitTokenRepository.findByTokenIdAndUser(tokenId, user)
			.orElseThrow(() -> new IllegalArgumentException("해당 깃 토큰이 존재하지 않거나 권한이 없습니다."));
	}

	// 깃 토큰 중복 여부 확인
	public void validateDuplicateAccessToken(String accessToken, User user) {
		if (gitTokenRepository.existsByAccessTokenAndUser(accessToken, user)) {
			throw new IllegalArgumentException("이미 등록된 AccessToken입니다.");
		}
	}
}
