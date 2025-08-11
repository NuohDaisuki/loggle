package com.loggle.backend.domain.retrofolder.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.retro.entity.Retro;
import com.loggle.backend.domain.retro.repository.RetroRepository;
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

@Service
@RequiredArgsConstructor
@Transactional
public class RetroFolderService {

	private final EntityValidator entityValidator;
	private final RetroFolderRepository retroFolderRepository;
	private final RetroRepository retroRepository;

	// 팀 회고 폴더 생성
	public void create(Long userId, RetroFolderCreateRequestDto request) {
		User user = entityValidator.validateUser(userId);
		RetroProject retroProject = entityValidator.validateRetroProject(request.getRetroProjectId());

		// 팀 프로젝트에서만 폴더 생성 가능
		entityValidator.validateTeamProjectForFolder(retroProject);

		// 소유자 또는 팀장만 폴더 생성 가능
		entityValidator.validateRetroProjectLeaderOrOwner(retroProject, user);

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
		entityValidator.validateRetroProjectMember(user, project);

		Sort.Direction direction = Sort.Direction.DESC;
		if ("asc".equalsIgnoreCase(sort)) {
			direction = Sort.Direction.ASC;
		}

		Sort sortOption = Sort.by(direction, "createdAt");

		List<RetroFolder> folders;
		if (keyword != null && !keyword.isBlank()) {
			folders = retroFolderRepository.findByRetroProjectAndTitleContainingIgnoreCase(project, keyword,
				sortOption);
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
		entityValidator.validateRetroFolderAccess(folder, user);

		return RetroFolderMapper.toDetailDto(folder);
	}

	// 팀 회고 폴더 수정
	public void update(Long userId, Long retroFolderId, RetroFolderUpdateDto request) {
		User user = entityValidator.validateUser(userId);
		RetroFolder folder = entityValidator.validateRetroFolder(retroFolderId);
		entityValidator.validateRetroFolderManageAccess(folder, user);

		folder.update(request.getTitle(), request.getDescription(), request.getTemplate());
	}

	// 팀 회고 폴더 삭제
	public void delete(Long userId, Long retroFolderId) {
		User user = entityValidator.validateUser(userId);
		RetroFolder folder = entityValidator.validateRetroFolder(retroFolderId);
		entityValidator.validateRetroFolderManageAccess(folder, user);

		// 해당 폴더의 모든 회고 삭제
		List<Retro> retros = retroRepository.findByRetroFolder(folder);
		retroRepository.deleteAll(retros);

		retroFolderRepository.delete(folder);
	}
}
