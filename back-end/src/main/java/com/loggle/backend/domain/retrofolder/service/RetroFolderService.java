package com.loggle.backend.domain.retrofolder.service;

import com.loggle.backend.domain.retrofolder.dto.RetroFolderCreateRequestDto;
import com.loggle.backend.domain.retrofolder.dto.RetroFolderDetailDto;
import com.loggle.backend.domain.retrofolder.dto.RetroFolderResponseDto;
import com.loggle.backend.domain.retrofolder.dto.RetroFolderUpdateDto;
import com.loggle.backend.domain.retrofolder.entity.RetroFolder;
import com.loggle.backend.domain.retrofolder.mapper.RetroFolderMapper;
import com.loggle.backend.domain.retrofolder.repository.RetroFolderRepository;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class RetroFolderService {

    private final EntityValidator entityValidator;
    private final RetroFolderRepository retroFolderRepository;

    // 팀 회고 폴더 생성
    public void create(Long userId, RetroFolderCreateRequestDto request) {
        User user = entityValidator.validateUser(userId);
        RetroProject retroProject = entityValidator.validateRetroProject(request.getRetroProjectId());

        RetroFolder retroFolder = RetroFolder.create(
                retroProject,
                request.getTitle(),
                request.getDescription(),
                request.getTemplate()
        );

        retroFolderRepository.save(retroFolder);
    }

    //회고 폴더 목록 조회
    @Transactional(readOnly = true)
    public List<RetroFolderResponseDto> getAll(Long userId, Long retroProjectId, String sort, String keyword) {
        User user = entityValidator.validateUser(userId);
        RetroProject project = entityValidator.validateRetroProject(retroProjectId);

        Sort.Direction direction = Sort.Direction.DESC;
        if ("asc".equalsIgnoreCase(sort)) {
            direction = Sort.Direction.ASC;
        }

        Sort sortOption = Sort.by(direction, "createdAt");

        List<RetroFolder> folders;
        if (keyword != null && !keyword.isBlank()) {
            folders = retroFolderRepository.findByRetroProjectAndTitleContainingIgnoreCase(project, keyword, sortOption);
        } else {
            folders = retroFolderRepository.findByRetroProject(project, sortOption);
        }

        return folders.stream().map(RetroFolderMapper::toDto).collect(Collectors.toList());
    }

    // 회고 폴더 상세 조회
    @Transactional(readOnly = true)
    public RetroFolderDetailDto getById(Long userId, Long retroFolderId) {
        User user = entityValidator.validateUser(userId);
        RetroFolder folder = entityValidator.validateRetroFolder(retroFolderId);
        // TODO: 해당 프로젝트의 팀장과 팀원만 볼 수 있게 검증 로직 구현

        return RetroFolderMapper.toDetailDto(folder);
    }

    // 팀 회고 폴더 수정
    public void update(Long userId, Long retroFolderId, RetroFolderUpdateDto request) {
        User user = entityValidator.validateUser(userId);
        RetroFolder folder = entityValidator.validateRetroFolder(retroFolderId);

        folder.update(request.getTitle(), request.getDescription(), request.getTemplate());
    }

    // 팀 회고 폴더 삭제
    public void delete(Long userId, Long retroFolderId) {
        User user = entityValidator.validateUser(userId);
        RetroFolder folder = entityValidator.validateRetroFolder(retroFolderId);

        retroFolderRepository.delete(folder);
    }
}
