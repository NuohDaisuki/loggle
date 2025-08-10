package com.loggle.backend.global.util;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.repository.DevlogRepository;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.devlogproject.repository.DevlogProjectRepository;
import com.loggle.backend.domain.git.entity.GitToken;
import com.loggle.backend.domain.git.repository.GitTokenRepository;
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
import org.springframework.stereotype.Component;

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

    // 회고 프로젝트 존재 여부 검증
    public RetroProject validateRetroProject(long retroProjectId) {
        return retroProjectRepository.findById(retroProjectId)
                .orElseThrow(() -> new IllegalArgumentException("회고 프로젝트를 찾을 수 없습니다."));
    }

    // 회고 프로젝트 소유자 검증
    public void validateRetroProjectOwnership(RetroProject project, User user) {
        if (!project.getOwner().equals(user)) {
            throw new IllegalArgumentException("사용자는 해당 개발일지 프로젝트의 권한이 없습니다");
        }
    }

    // 팀원 중복 여부 검증
    public void validateDuplicateMenber(RetroProject retroProject, User user) {
        if (retroMemberRepository.existsByRetroProjectAndUser(retroProject, user)) {
            throw new IllegalStateException("이미 추가된 팀원입니다.");
        }
    }

    // 팀원 존재 여부 검증
    public RetroMembers validateRetroMembers(RetroMemberId retroMemberId) {
        return retroMemberRepository.findById(retroMemberId)
                .orElseThrow(() -> new IllegalArgumentException("팀원을 찾을 수 없습니다."));
    }

    // 해당 프로젝트의 팀원인지 검증
    public void validateRetroMemberOwnership(RetroMembers retroMember, RetroProject retroProject) {
        if (!retroMember.getRetroProject().getRetroProjectId().equals(retroProject.getRetroProjectId())) {
            throw new IllegalArgumentException("해당 프로젝트의 팀원이 아닙니다.");
        }
    }

    // 해당 회고 폴더가 존재하는지 검증
    public RetroFolder validateRetroFolder(Long retroFolderId) {
        return retroFolderRepository.findById(retroFolderId)
                .orElseThrow(() -> new IllegalArgumentException("해당 회고 폴더를 찾을 수 없습니다."));
    }


}
