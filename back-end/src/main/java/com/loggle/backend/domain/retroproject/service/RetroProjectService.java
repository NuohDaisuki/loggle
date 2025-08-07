package com.loggle.backend.domain.retroproject.service;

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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
@Transactional
public class RetroProjectService {

    @Value("{front.base-url}")
    private String frontUrl;

    private final EntityValidator entityValidator;
    private final RetroProjectMapper retroProjectMapper;
    private final RetroProjectRepository retroProjectRepository;
    private final InviteTokenProvider inviteTokenProvider;
    private final RetroMemberService retroMemberService;

    public void create(Long userId, RetroProjectRequestDto request) {
        User owner = entityValidator.validateUser(userId);
        RetroProject retroProject = RetroProject.create(
                owner,
                request.getName(),
                request.getDescription(),
                request.getIsTeam()
        );
        retroProjectRepository.save(retroProject);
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

    public List<RetroProjectResponseDto> getAllByType(Long userId, boolean isTeam, String sort, String keyword) {
        User user = entityValidator.validateUser(userId);

        List<RetroProject> projects;
        if (isTeam) {
            projects = retroProjectRepository.findTeamProjects(user.getUserId());
        } else {
            projects = retroProjectRepository.findByOwnerUserIdAndIsTeamFalse(user.getUserId());
        }

        Stream<RetroProject> stream = projects.stream();

        if (keyword != null && !keyword.isBlank()) {
            stream = stream.filter(p -> p.getName().toLowerCase().contains(keyword.toLowerCase()));
        }

        if ("asc".equalsIgnoreCase(sort)) {
            stream = stream.sorted(Comparator.comparing(RetroProject::getCreatedAt));
        } else {
            stream = stream.sorted(Comparator.comparing(RetroProject::getCreatedAt).reversed());
        }

        return retroProjectMapper.toDtoList(stream.toList());
    }

    public RetroProjectResponseDto getById(Long userId, Long retroProjectId) {
        User user = entityValidator.validateUser(userId);
        RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
        entityValidator.validateRetroProjectOwnership(retroProject, user);
        return retroProjectMapper.toDto(retroProject);
    }

    public void update(Long userId, Long retroProjectId, RetroProjectUpdateDto request) {
        User user = entityValidator.validateUser(userId);
        RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
        entityValidator.validateRetroProjectOwnership(retroProject, user);

        retroProject.update(request.getName(), request.getDescription());
    }

    public void delete(Long userId, Long retroProjectId) {
        User user = entityValidator.validateUser(userId);
        RetroProject retroProject = entityValidator.validateRetroProject(retroProjectId);
        entityValidator.validateRetroProjectOwnership(retroProject, user);
        retroProjectRepository.delete(retroProject);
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
        return frontUrl + "invite?token=" + inviteToken;
    }

    // 팀원 추가 메서드
    public void insertMember(String inviteToken, Long userId, HttpServletResponse response) throws IOException {
        // 초대 토큰 유효성 검사 (Redis)
        if (!inviteTokenProvider.validateToken(inviteToken)) {
            throw new IllegalArgumentException("해당 초대 링크를 찾을 수 없습니다.");
        }
        // 초대 토큰 -> 회고 프로젝트 ID 추출
        String retroProjectId = inviteTokenProvider.getRetroProjectIdFromToken(inviteToken);

        // 해당 회고 프로젝트에 팀원 추가
        retroMemberService.addMember(Long.parseLong(retroProjectId), userId, false);

        // 해당 회고 프로젝트 페이지로 리다이렉트
        response.sendRedirect(String.format("%s/retro-project/%s", frontUrl, retroProjectId));
    }
}
