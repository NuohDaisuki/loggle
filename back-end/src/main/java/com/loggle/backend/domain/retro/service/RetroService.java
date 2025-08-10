package com.loggle.backend.domain.retro.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.repository.DevlogRepository;
import com.loggle.backend.domain.retro.dto.RetroAIDraftRequestDto;
import com.loggle.backend.domain.retro.dto.RetroAIDraftResponseDto;
import com.loggle.backend.domain.retro.dto.RetroCreateRequestDto;
import com.loggle.backend.domain.retro.dto.RetroDetailResponseDto;
import com.loggle.backend.domain.retro.dto.RetroListResponseDto;
import com.loggle.backend.domain.retro.dto.RetroUpdateRequestDto;
import com.loggle.backend.domain.retro.dto.RetroUpdateResponseDto;
import com.loggle.backend.domain.retro.entity.Retro;
import com.loggle.backend.domain.retro.entity.RetroFolder;
import com.loggle.backend.domain.retro.entity.RetroProject;
import com.loggle.backend.domain.retro.mapper.RetroMapper;
import com.loggle.backend.domain.retro.repository.RetroFolderRepository;
import com.loggle.backend.domain.retro.repository.RetroProjectRepository;
import com.loggle.backend.domain.retro.repository.RetroRepository;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class RetroService {

	private final EntityValidator validator;
	private final RetroRepository retroRepository;
	private final RetroProjectRepository retroProjectRepository;
	private final RetroFolderRepository retroFolderRepository;
	private final DevlogRepository devlogRepository;
	// private final AiGenerationClient aiGenerationClient; // AI 클라이언트 주입 필요

	public RetroAIDraftResponseDto generateDraft(Long userId, RetroAIDraftRequestDto dto) {
		User user = validator.validateUser(userId);
		RetroProject project = validator.validateRetroProject(dto.getRetroProjectId());
		validator.validateRetroProjectOwnership(project, user);

		// 개발일지 검증 및 조회
		List<Devlog> devlogs = validateAndGetDevlogs(dto.getDevlogIds(), user);

		String template;
		if (project.getIsTeam()) {
			// 팀 프로젝트: 폴더 필수, 템플릿 오버라이드 금지
			if (dto.getRetroFolderId() == null) {
				throw new IllegalArgumentException("팀 프로젝트에서는 회고 폴더 ID가 필수입니다.");
			}
			if (dto.getTemplate() != null) {
				throw new IllegalArgumentException("팀 프로젝트에서는 템플릿을 직접 지정할 수 없습니다.");
			}

			RetroFolder folder = validator.validateRetroFolder(dto.getRetroFolderId());
			validator.validateFolderOwnership(folder, project);
			template = folder.getTemplate();

		} else {
			// 개인 프로젝트: 폴더 금지, 템플릿 필수
			if (dto.getRetroFolderId() != null) {
				throw new IllegalArgumentException("개인 프로젝트에서는 회고 폴더 ID를 지정할 수 없습니다.");
			}
			if (dto.getTemplate() == null) {
				throw new IllegalArgumentException("개인 프로젝트에서는 템플릿이 필수입니다.");
			}
			template = dto.getTemplate();
		}

		// AI 초안 생성 요청
		Object aiContent = requestAIDraft(devlogs, template);

		return RetroMapper.toDraftDto(template, aiContent);
	}

	public void createRetro(Long userId, RetroCreateRequestDto dto) {
		User user = validator.validateUser(userId);
		RetroProject project = validator.validateRetroProject(dto.getRetroProjectId());
		validator.validateRetroProjectOwnership(project, user);

		RetroFolder folder = null;
		String template;

		if (project.getIsTeam()) {
			// 팀 프로젝트: 폴더 필수, 제목은 자동 생성
			if (dto.getRetroFolderId() == null) {
				throw new IllegalArgumentException("팀 프로젝트에서는 회고 폴더 ID가 필수입니다.");
			}

			folder = validator.validateRetroFolder(dto.getRetroFolderId());
			validator.validateFolderOwnership(folder, project);
			template = folder.getTemplate();

			// 팀 프로젝트는 제목 자동 생성
			String title = user.getNickname() + "의 회고";

			Retro retro = Retro.create(title, dto.getDescription(), template,
				dto.getContent(), project, folder, user);
			retroRepository.save(retro);

		} else {
			// 개인 프로젝트: 폴더 금지
			if (dto.getRetroFolderId() != null) {
				throw new IllegalArgumentException("개인 프로젝트에서는 회고 폴더 ID를 지정할 수 없습니다.");
			}
			template = dto.getTemplate();

			Retro retro = Retro.create(dto.getTitle(), dto.getDescription(), template,
				dto.getContent(), project, null, user);
			retroRepository.save(retro);
		}
	}

	@Transactional(readOnly = true)
	public List<RetroListResponseDto> getRetros(Long userId, Long retroProjectId, Long retroFolderId) {
		User user = validator.validateUser(userId);
		RetroProject project = validator.validateRetroProject(retroProjectId);
		validator.validateRetroProjectOwnership(project, user);

		List<Retro> retros;

		if (project.getIsTeam()) {
			if (retroFolderId != null) {
				// 특정 폴더의 회고 조회
				RetroFolder folder = validator.validateRetroFolder(retroFolderId);
				validator.validateFolderOwnership(folder, project);
				retros = retroRepository.findByRetroFolder(folder);
			} else {
				// 프로젝트 전체 회고 조회
				retros = retroRepository.findByRetroProject(project);
			}
		} else {
			// 개인 프로젝트: 폴더 지정 시 에러
			if (retroFolderId != null) {
				throw new IllegalArgumentException("개인 프로젝트에서는 회고 폴더를 지정할 수 없습니다.");
			}
			retros = retroRepository.findByRetroProject(project);
		}

		return retros.stream()
			.map(RetroMapper::toListDto)
			.toList();
	}

	@Transactional(readOnly = true)
	public RetroDetailResponseDto getRetro(Long userId, Long retroId) {
		User user = validator.validateUser(userId);
		Retro retro = validator.validateRetro(retroId);
		validator.validateRetroOwnership(retro, user);

		return RetroMapper.toDetailDto(retro);
	}

	public RetroUpdateResponseDto updateRetro(Long userId, Long retroId, RetroUpdateRequestDto dto) {
		User user = validator.validateUser(userId);
		Retro retro = validator.validateRetro(retroId);
		validator.validateRetroOwnership(retro, user);

		if (retro.getRetroProject().getIsTeam()) {
			// 팀 프로젝트: 제목/설명 수정 금지
			if (dto.getTitle() != null || dto.getDescription() != null) {
				throw new IllegalArgumentException("팀 프로젝트에서는 제목과 설명을 수정할 수 없습니다.");
			}
			retro.updateContentOnly(dto.getContent());
		} else {
			// 개인 프로젝트: 모든 항목 수정 가능
			retro.update(dto.getTitle(), dto.getDescription(), dto.getContent());
		}

		return new RetroUpdateResponseDto(retro.getRetroId());
	}

	public void deleteRetro(Long userId, Long retroId) {
		User user = validator.validateUser(userId);
		Retro retro = validator.validateRetro(retroId);
		validator.validateRetroOwnership(retro, user);

		retroRepository.delete(retro);
	}

	private List<Devlog> validateAndGetDevlogs(List<Long> devlogIds, User user) {
		List<Devlog> devlogs = devlogRepository.findByDevlogIdInAndUser(devlogIds, user);

		if (devlogs.size() != devlogIds.size()) {
			throw new IllegalArgumentException("일부 개발일지를 찾을 수 없거나 접근 권한이 없습니다.");
		}

		return devlogs;
	}

	private Object requestAIDraft(List<Devlog> devlogs, String template) {
		// TODO: AI 클라이언트를 통한 실제 AI 요청 구현
		// String aiResponse = aiGenerationClient.generateRetro(devlogs, template);
		// return RetroMapper.createAIContentByTemplate(template, aiResponse);

		// 임시 더미 데이터
		return RetroMapper.createAIContentByTemplate(template, "AI 생성된 회고 내용");
	}

}