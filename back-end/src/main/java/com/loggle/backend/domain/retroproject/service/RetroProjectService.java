package com.loggle.backend.domain.retroproject.service;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.retro.repository.RetroRepository;
import com.loggle.backend.domain.retrofolder.repository.RetroFolderRepository;
import com.loggle.backend.domain.retromember.entity.RetroMemberId;
import com.loggle.backend.domain.retromember.entity.RetroMembers;
import com.loggle.backend.domain.retromember.repository.RetroMemberRepository;
import com.loggle.backend.domain.retromember.service.RetroMemberService;
import com.loggle.backend.domain.retroproject.dto.RetroProjectPermissionResponseDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectRequestDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectResponseDto;
import com.loggle.backend.domain.retroproject.dto.RetroProjectUpdateDto;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.domain.retroproject.invite.InviteTokenProvider;
import com.loggle.backend.domain.retroproject.mapper.RetroProjectMapper;
import com.loggle.backend.domain.retroproject.repository.RetroProjectRepository;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class RetroProjectService {

	@Value("${front.base-url}")
	private String frontUrl;

	private final EntityValidator entityValidator;
	private final RetroProjectMapper retroProjectMapper;
	private final RetroRepository retroRepository;
	private final RetroFolderRepository retroFolderRepository;
	private final RetroProjectRepository retroProjectRepository;
	private final RetroMemberRepository retroMemberRepository;
	private final InviteTokenProvider inviteTokenProvider;
	private final RetroMemberService retroMemberService;

	@Transactional
	public void create(Long userId, RetroProjectRequestDto request) {
		User owner = entityValidator.validateUser(userId);

		if (Boolean.TRUE.equals(request.getIsTeam())) {
			// 팀 회고: devlogProjectId는 반드시 null이어야 함
			if (request.getDevlogProjectId() != null) {
				throw new IllegalArgumentException("팀 회고는 devlogProjectId를 지정할 수 없습니다.");
			}
			RetroProject rp = RetroProject.createTeam(owner, request.getTitle());
			retroProjectRepository.save(rp);
			return;
		}

		// 개인 회고: devlogProjectId 필수 + 소유권 검증
		if (request.getDevlogProjectId() == null) {
			throw new IllegalArgumentException("개인 회고는 devlogProjectId가 필요합니다.");
		}
		DevlogProject devlogProject = entityValidator.validateDevlogProject(request.getDevlogProjectId());
		entityValidator.validateDevlogProjectOwnership(devlogProject, owner);

		RetroProject rp = RetroProject.createPersonal(
			owner, request.getTitle(), devlogProject);
		retroProjectRepository.save(rp);
	}

	@Transactional(readOnly = true)
	public List<RetroProjectResponseDto> getAll(Long userId, String sort, String keyword) {
		User user = entityValidator.validateUser(userId);

		Sort.Direction direction = Sort.Direction.DESC;
		if ("asc".equalsIgnoreCase(sort)) {
			direction = Sort.Direction.ASC;
		}

		Sort sortOption = Sort.by(direction, "createdAt");

		List<RetroProject> retroProjects;
		if (keyword != null && !keyword.isBlank()) {
			// 키워드 검색 + 정렬
			retroProjects = retroProjectRepository.findByUserAndNameContainingIgnoreCase(user.getUserId(), keyword,
				sortOption);
		} else {
			// 전체 조회 + 정렬
			retroProjects = retroProjectRepository.findByUser(user.getUserId(), sortOption);
		}

		return retroProjectMapper.toDtoList(retroProjects);
	}

	// public List<RetroProjectResponseDto> getAllByType(Long userId, boolean isTeam, String sort, String keyword) {
	// 	User user = entityValidator.validateUser(userId);
	//
	// 	List<RetroProject> projects;
	// 	if (isTeam) {
	// 		projects = retroProjectRepository.findTeamProjects(user.getUserId());
	// 	} else {
	// 		projects = retroProjectRepository.findByOwnerUserIdAndIsTeamFalse(user.getUserId());
	// 	}
	//
	// 	Stream<RetroProject> stream = projects.stream();
	//
	// 	if (keyword != null && !keyword.isBlank()) {
	// 		stream = stream.filter(p -> p.getTitle().toLowerCase().contains(keyword.toLowerCase()));
	// 	}
	//
	// 	if ("asc".equalsIgnoreCase(sort)) {
	// 		stream = stream.sorted(Comparator.comparing(RetroProject::getCreatedAt));
	// 	} else {
	// 		stream = stream.sorted(Comparator.comparing(RetroProject::getCreatedAt).reversed());
	// 	}
	//
	// 	return retroProjectMapper.toDtoList(stream.toList());
	// }

	public RetroProjectResponseDto getById(Long userId, Long retroProjectId) {
		User user = entityValidator.validateUser(userId);
		RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
		entityValidator.validateRetroProjectOwnership(retroProject, user);
		return retroProjectMapper.toDto(retroProject);
	}

	public RetroProjectPermissionResponseDto getPermissions(Long userId, Long retroProjectId) {
		User user = entityValidator.validateUser(userId);
		RetroProject project = entityValidator.validateRetroProject(retroProjectId);

		boolean isOwner = project.getOwner().getUserId().equals(user.getUserId());

		// 개인 프로젝트: 오너만 접근. 폴더 없음.
		if (!project.getIsTeam()) {
			// 개인은 사실 이 API 안 써도 되지만, 호출 시 전부 true 주면 프론트 분기 단순화
			return retroProjectMapper.personalOwner();
		}

		// 팀 프로젝트
		// 오너는 최상위 권한
		if (isOwner) {
			return retroProjectMapper.teamOwner();
		}

		// 팀원 여부만 확인 (역할 세분화 필요하면 여기서 분기 확장)
		RetroMemberId id = new RetroMemberId(retroProjectId, user.getUserId());
		Optional<RetroMembers> membership = retroMemberRepository.findById(id);

		if (membership.isPresent()) {
			// 요구사항: "그냥 팀원이면 모든 조회랑, 폴더 안 '회고' 추가/수정/삭제 가능"
			return retroProjectMapper.teamMember();
		}

		// 비멤버: 접근 불가(조회도 X) — 필요하면 조회만 허용으로 바꿔도 됨
		return retroProjectMapper.forbidden();
	}

	public void update(Long userId, Long retroProjectId, RetroProjectUpdateDto request) {
		User user = entityValidator.validateUser(userId);
		RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
		// 수정은 소유자만 가능
		entityValidator.validateRetroProjectOwnership(retroProject, user);

		// 팀 <-> 개인 전환 불가 (isTeam 수정 없음)
		if (retroProject.getIsTeam()) {
			// 팀 회고는 devlogProjectId 수정 불가
			if (request.getDevlogProjectId() != null) {
				throw new IllegalArgumentException("팀 회고 프로젝트는 devlogProjectId를 수정할 수 없습니다.");
			}
			retroProject.updateTeam(request.getTitle());
		} else {
			// 개인 회고: devlogProjectId 수정 가능
			if (request.getDevlogProjectId() == null) {
				throw new IllegalArgumentException("개인 회고 프로젝트는 devlogProjectId가 필요합니다.");
			}
			DevlogProject newDp = entityValidator.validateDevlogProject(request.getDevlogProjectId());
			entityValidator.validateDevlogProjectOwnership(newDp, user);

			retroProject.updatePersonal(request.getTitle(), newDp);
		}
	}

	public void delete(Long userId, Long retroProjectId) {
		User user = entityValidator.validateUser(userId);
		RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
		entityValidator.validateRetroProjectOwnership(retroProject, user);

		// 연관 데이터 순서대로 삭제
		deleteRelatedData(retroProject);

		retroProjectRepository.delete(retroProject);
	}

	// 연관 데이터 삭제 헬퍼 메서드
	private void deleteRelatedData(RetroProject retroProject) {
		// 1. 모든 회고 삭제 (회고가 폴더를 참조하므로 먼저 삭제)
		retroRepository.deleteByRetroProject(retroProject);

		// 2. 모든 회고 폴더 삭제
		retroFolderRepository.deleteByRetroProject(retroProject);

		// 3. 모든 회고 멤버 삭제
		retroMemberRepository.deleteByRetroProject(retroProject);
	}

	public String generateInviteLink(Long retroProjectId, Long ownerId) {
		// 1. 회고 프로젝트 유효성 확인
		RetroProject project = entityValidator.validateRetroProject(retroProjectId);

		// 2. 팀장 권한 확인
		if (!project.getOwner().getUserId().equals(ownerId)) {
			throw new IllegalArgumentException("팀장만 초대 링크를 생성할 수 있습니다.");
		}

		// 3. 초대 토큰 생성
		String inviteToken = inviteTokenProvider.createInviteToken(retroProjectId);

		// 4. 초대 URL 생성 후 리턴
		return frontUrl + "/invite?token=" + inviteToken;
	}

	// 팀원 추가 메서드
	public Long insertMember(String inviteToken, Long userId, HttpServletResponse response) throws IOException {
		// 초대 토큰 유효성 검사
		if (!inviteTokenProvider.validateToken(inviteToken)) {
			throw new IllegalArgumentException("해당 초대 링크를 찾을 수 없습니다.");
		}
		// 초대 토큰 -> 회고 프로젝트 ID 추출
		Long retroProjectId = Long.parseLong(inviteTokenProvider.getRetroProjectIdFromToken(inviteToken));

		// 해당 회고 프로젝트에 팀원 추가
		retroMemberService.addMember(retroProjectId, userId);

		return retroProjectId;
	}
}
