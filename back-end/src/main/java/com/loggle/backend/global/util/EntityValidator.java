package com.loggle.backend.global.util;

import java.util.List;

import org.springframework.stereotype.Component;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.repository.DevlogRepository;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.devlogproject.repository.DevlogProjectRepository;
import com.loggle.backend.domain.git.entity.GitToken;
import com.loggle.backend.domain.git.repository.GitTokenRepository;
import com.loggle.backend.domain.retro.entity.Retro;
import com.loggle.backend.domain.retro.repository.RetroRepository;
import com.loggle.backend.domain.retrofolder.entity.RetroFolder;
import com.loggle.backend.domain.retrofolder.repository.RetroFolderRepository;
import com.loggle.backend.domain.retromember.entity.RetroMemberId;
import com.loggle.backend.domain.retromember.entity.RetroMembers;
import com.loggle.backend.domain.retromember.repository.RetroMemberRepository;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.domain.retroproject.repository.RetroProjectRepository;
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
	private final RetroProjectRepository retroProjectRepository;
	private final RetroMemberRepository retroMemberRepository;
	private final RetroFolderRepository retroFolderRepository;
	private final RetroRepository retroRepository;

	// 사용자 존재 여부 검증
	public User validateUser(long userId) {
		return userRepository.findById(userId)
			.orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다"));
	}

	// ========== 깃 토큰 관련 검증 ==========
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

	// ========== 개발일지 프로젝트 관련 검증 ==========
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

	// ========== 개발일지 프로젝트 관련 검증 ==========
	// 개발일지 존재 여부 검증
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

	// 개발일지 검증 및 조회 (여러 개발일지 ID를 받아서 해당 사용자 소유인지 확인)
	public List<Devlog> validateAndGetDevlogs(List<Long> devlogIds, User user) {
		if (devlogIds == null || devlogIds.isEmpty()) {
			throw new IllegalArgumentException("개발일지 ID 목록이 필요합니다");
		}

		List<Devlog> devlogs = devlogRepository.findByDevlogIdInAndUser(devlogIds, user);

		if (devlogs.size() != devlogIds.size()) {
			throw new IllegalArgumentException("일부 개발일지를 찾을 수 없거나 접근 권한이 없습니다");
		}

		return devlogs;
	}

	// ========== 회고 프로젝트 관련 검증 ==========

	// 회고 프로젝트 존재 여부 검증
	public RetroProject validateRetroProject(Long retroProjectId) {
		return retroProjectRepository.findById(retroProjectId)
			.orElseThrow(() -> new IllegalArgumentException("회고 프로젝트를 찾을 수 없습니다"));
	}

	// 회고 프로젝트 소유자 검증
	public void validateRetroProjectOwnership(RetroProject retroProject, User user) {
		if (!retroProject.getOwner().equals(user)) {
			throw new IllegalArgumentException("해당 회고 프로젝트의 소유자만 접근할 수 있습니다");
		}
	}

	// 회고 프로젝트 팀장 또는 소유자 검증 (폴더 생성/수정 권한)
	public void validateRetroProjectLeaderOrOwner(RetroProject retroProject, User user) {
		// 1. 소유자인지 확인
		if (retroProject.getOwner().equals(user)) {
			return;
		}

		// 2. 팀장인지 확인
		// boolean isLeader = retroMemberRepository.existsByUserAndRetroProjectAndIsLeaderTrue(user, retroProject);
		// if (!isLeader) {
		// 	throw new IllegalArgumentException("해당 회고 프로젝트의 소유자 또는 팀장만 접근할 수 있습니다");
		// }
	}

	// 회고 프로젝트 멤버 검증 (조회 권한)
	public void validateRetroProjectMember(User user, RetroProject retroProject) {
		// 1. 소유자인지 확인
		if (retroProject.getOwner().equals(user)) {
			return;
		}

		// 2. 팀원인지 확인
		boolean isMember = retroMemberRepository.existsByUserAndRetroProject(user, retroProject);
		if (!isMember) {
			throw new IllegalArgumentException("해당 회고 프로젝트의 멤버만 접근할 수 있습니다");
		}
	}

	// ========== 회고 멤버 관련 검증 ==========

	// 회고 멤버 존재 여부 검증
	public RetroMembers validateRetroMembers(RetroMemberId retroMemberId) {
		return retroMemberRepository.findById(retroMemberId)
			.orElseThrow(() -> new IllegalArgumentException("회고 멤버를 찾을 수 없습니다"));
	}

	// 회고 멤버 소속 검증
	public void validateRetroMemberOwnership(RetroMembers member, RetroProject retroProject) {
		if (!member.getRetroProject().equals(retroProject)) {
			throw new IllegalArgumentException("해당 회고 프로젝트의 멤버가 아닙니다");
		}
	}

	// 중복 멤버 검증
	public void validateDuplicateMenber(RetroProject retroProject, User user) {
		if (retroMemberRepository.existsByUserAndRetroProject(user, retroProject)) {
			throw new IllegalArgumentException("이미 해당 회고 프로젝트의 멤버입니다");
		}
	}

	// ========== 회고 폴더 관련 검증 ==========

	// 회고 폴더 존재 여부 검증
	public RetroFolder validateRetroFolder(Long retroFolderId) {
		return retroFolderRepository.findById(retroFolderId)
			.orElseThrow(() -> new IllegalArgumentException("회고 폴더를 찾을 수 없습니다"));
	}

	// 회고 폴더 접근 권한 검증 (조회 권한) (팀, 개인 모두 사용 가능)
	public void validateRetroFolderAccess(RetroFolder retroFolder, User user) {
		RetroProject retroProject = retroFolder.getRetroProject();
		validateRetroProjectMember(user, retroProject);
	}

	// 회고 폴더 관리 권한 검증 (수정/삭제)
	//프로젝트 소유자만 폴더를 관리할 수 있음
	public void validateRetroFolderManageAccess(RetroFolder folder, User user) {
		RetroProject project = folder.getRetroProject();

		// 프로젝트 소유자인지 확인
		if (!project.getOwner().equals(user)) {
			throw new IllegalArgumentException("회고 폴더를 관리할 권한이 없습니다. 프로젝트 소유자만 가능합니다.");
		}
	}

	// 팀 프로젝트에서만 폴더 생성 가능 검증
	public void validateTeamProjectForFolder(RetroProject retroProject) {
		if (!retroProject.getIsTeam()) {
			throw new IllegalArgumentException("개인 회고 프로젝트에서는 폴더를 생성할 수 없습니다");
		}
	}

	// ========== 회고(Retro) 관련 검증 ==========

	// 회고 존재 여부 검증
	public Retro validateRetro(Long retroId) {
		return retroRepository.findById(retroId)
			.orElseThrow(() -> new IllegalArgumentException("회고를 찾을 수 없습니다"));
	}

	// 회고 소유자 검증
	public void validateRetroOwnership(Retro retro, User user) {
		if (!retro.getUser().equals(user)) {
			throw new IllegalArgumentException("해당 회고의 작성자만 접근할 수 있습니다");
		}
	}

	// 폴더 소속 검증 (폴더가 해당 프로젝트에 속하는지)
	public void validateFolderOwnership(RetroFolder folder, RetroProject project) {
		if (!folder.getRetroProject().equals(project)) {
			throw new IllegalArgumentException("해당 폴더는 이 회고 프로젝트에 속하지 않습니다");
		}
	}

}