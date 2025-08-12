package com.loggle.backend.domain.git.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.git.entity.GitToken;
import com.loggle.backend.domain.git.type.GitType;
import com.loggle.backend.domain.user.entity.User;

public interface GitTokenRepository extends JpaRepository<GitToken, Long> {

	// 깃 토큰 존재 및 소유자 조회
	Optional<GitToken> findByTokenIdAndUser(long tokenId, User user);

	// 사용자 기준 전체 토큰 조회
	List<GitToken> findAllByUser(User user);

	// 사용자 기준 타입별 토큰 조회
	List<GitToken> findAllByUserAndType(User user, GitType type);

	// 해당 토큰이 이미 존재하는지 확인
	boolean existsByAccessTokenAndUser(String accessToken, User user);
}
