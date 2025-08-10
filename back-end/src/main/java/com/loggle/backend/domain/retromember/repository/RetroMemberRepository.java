package com.loggle.backend.domain.retromember.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.retromember.entity.RetroMemberId;
import com.loggle.backend.domain.retromember.entity.RetroMembers;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.domain.user.entity.User;

public interface RetroMemberRepository extends JpaRepository<RetroMembers, RetroMemberId> {
	boolean existsByRetroProjectAndUser(RetroProject project, User user);

	List<RetroMembers> findAllByRetroProject(RetroProject retroProject);
}
