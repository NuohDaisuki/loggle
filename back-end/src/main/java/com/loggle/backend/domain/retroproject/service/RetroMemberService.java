package com.loggle.backend.domain.retroproject.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.retroproject.dto.RetroMemberDto;
import com.loggle.backend.domain.retroproject.entity.RetroMemberId;
import com.loggle.backend.domain.retroproject.entity.RetroMembers;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.domain.retroproject.mapper.RetroMembersMapper;
import com.loggle.backend.domain.retroproject.repository.RetroMemberRepository;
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
	public void updateMember(Long retroProjectId, RetroMemberId retroMemberId) {
		RetroMembers member = entityValidator.validateRetroMembers(retroMemberId);
		RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);

		entityValidator.validateRetroMemberOwnership(member, retroProject);
		member.updateLeader();
	}

	// 팀원 삭제
	@Transactional
	public void removeMember(Long retroProjectId, RetroMemberId retroMemberId) {
		RetroMembers member = entityValidator.validateRetroMembers(retroMemberId);
		RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
		
		entityValidator.validateRetroMemberOwnership(member, retroProject);
		retroMemberRepository.delete(member);
	}
}
