package com.loggle.backend.domain.retromember.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.retromember.dto.RetroMemberDto;
import com.loggle.backend.domain.retromember.entity.RetroMemberId;
import com.loggle.backend.domain.retromember.entity.RetroMembers;
import com.loggle.backend.domain.retromember.mapper.RetroMembersMapper;
import com.loggle.backend.domain.retromember.repository.RetroMemberRepository;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class RetroMemberService {

	private final EntityValidator entityValidator;
	private final RetroMembersMapper retroMembersMapper;
	private final RetroMemberRepository retroMemberRepository;

	// 팀원 추가
	public void addMember(Long retroProjectId, Long userId, boolean isLeader) {
		RetroProject project = entityValidator.validateRetroProject(retroProjectId);
		User user = entityValidator.validateUser(userId);

		entityValidator.validateDuplicateMenber(project, user);
		retroMemberRepository.save(RetroMembers.create(user, project, isLeader));
	}

	// 팀원 목록
	@Transactional(readOnly = true)
	public List<RetroMemberDto> getMemberList(Long retroProjectId) {
		RetroProject project = entityValidator.validateRetroProject(retroProjectId);

		List<RetroMembers> members = retroMemberRepository.findAllByRetroProject(project);
		return retroMembersMapper.toDtoList(members);
	}

	// 팀원 권한 수정
	public void updateMember(Long retroProjectId, RetroMemberId retroMemberId, Long userId) {
		RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
		User user = entityValidator.validateUser(userId);

		boolean actingIsLeader = retroMemberRepository
			.existsByUserAndRetroProjectAndIsLeaderTrue(user, retroProject);
		if (!actingIsLeader) {
			throw new IllegalStateException("팀장만 권한을 변경할 수 있습니다.");
		}

		RetroMembers member = entityValidator.validateRetroMembers(retroMemberId);
		entityValidator.validateRetroMemberOwnership(member, retroProject);

		if (member.getUser().getUserId().equals(userId)) {
			throw new IllegalArgumentException("본인에게 팀장 권한을 위임할 수 없습니다.");
		}

		RetroMembers owner = retroMemberRepository.findByUserAndRetroProject(user, retroProject);

		member.updateLeader();
		owner.updateLeader();
	}

	// 팀원 삭제
	@Transactional
	public void removeMember(Long retroProjectId, RetroMemberId retroMemberId, Long userId) {
		RetroMembers member = entityValidator.validateRetroMembers(retroMemberId);
		User user = entityValidator.validateUser(userId);
		RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);

		boolean actingIsLeader = retroMemberRepository
			.existsByUserAndRetroProjectAndIsLeaderTrue(user, retroProject);
		if (!actingIsLeader) {
			throw new IllegalStateException("팀장만 팀원을 삭제할 수 있습니다.");
		}

		entityValidator.validateRetroMemberOwnership(member, retroProject);
		
		retroMemberRepository.delete(member);
	}
}
