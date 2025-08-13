package com.loggle.backend.domain.retromember.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.retromember.entity.RetroMemberId;
import com.loggle.backend.domain.retromember.entity.RetroMembers;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.domain.user.entity.User;

public interface RetroMemberRepository extends JpaRepository<RetroMembers, RetroMemberId> {
	boolean existsByRetroProjectAndUser(RetroProject project, User user);

	// 특정 회고 프로젝트의 모든 멤버 조회
	List<RetroMembers> findAllByRetroProject(RetroProject retroProject);

	// 사용자가 특정 회고 프로젝트의 멤버인지 확인
	boolean existsByUserAndRetroProject(User user, RetroProject retroProject);

	// 사용자가 특정 회고 프로젝트의 팀장인지 확인
	boolean existsByUserAndRetroProjectAndIsLeaderTrue(User user, RetroProject retroProject);

	// 특정 회고 프로젝트의 모든 멤버 삭제
	void deleteByRetroProject(RetroProject retroProject);
	// (EntityValidator에서 사용) 특정 멤버 조회
	Optional<RetroMembers> findById(RetroMemberId id);

	RetroMembers findByUserAndRetroProject(User user, RetroProject retroProject);
}
