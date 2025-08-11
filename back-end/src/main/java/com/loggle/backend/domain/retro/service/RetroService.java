package com.loggle.backend.domain.retro.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.retro.dto.RetroAIDraftRequestDto;
import com.loggle.backend.domain.retro.dto.RetroAIDraftResponseDto;
import com.loggle.backend.domain.retro.dto.RetroCreateRequestDto;
import com.loggle.backend.domain.retro.dto.RetroDetailResponseDto;
import com.loggle.backend.domain.retro.dto.RetroListResponseDto;
import com.loggle.backend.domain.retro.dto.RetroTemplateResponseDto;
import com.loggle.backend.domain.retro.dto.RetroUpdateRequestDto;
import com.loggle.backend.domain.retro.dto.RetroUpdateResponseDto;
import com.loggle.backend.domain.retro.entity.Retro;
import com.loggle.backend.domain.retro.mapper.RetroMapper;
import com.loggle.backend.domain.retro.repository.RetroRepository;
import com.loggle.backend.domain.retrofolder.entity.RetroFolder;
import com.loggle.backend.domain.retrofolder.repository.RetroFolderRepository;
import com.loggle.backend.domain.retrofolder.type.TemplateType;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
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
	private final RetroFolderRepository retroFolderRepository;
	private final RetroAIClient retroAIClient;

	@Transactional(readOnly = true)
	public RetroTemplateResponseDto getTemplate(Long userId, Long retroProjectId, Long retroFolderId) {
		// 사용자 및 회고 프로젝트 검증
		User user = validator.validateUser(userId);
		RetroProject project = validator.validateRetroProject(retroProjectId);
		validator.validateRetroProjectOwnership(project, user);

		// 개인 프로젝트인 경우 에러
		if (!project.getIsTeam()) {
			throw new IllegalArgumentException("개인 프로젝트에서는 템플릿 조회를 할 수 없습니다.");
		}

		// 회고 폴더 검증 및 템플릿 조회
		RetroFolder folder = validator.validateRetroFolder(retroFolderId);
		validator.validateFolderOwnership(folder, project);

		return new RetroTemplateResponseDto(folder.getTemplate());
	}

	public RetroAIDraftResponseDto generateDraft(Long userId, RetroAIDraftRequestDto dto) {
		User user = validator.validateUser(userId);
		RetroProject project = validator.validateRetroProject(dto.getRetroProjectId());
		validator.validateRetroProjectOwnership(project, user);

		// 개발일지 검증 및 조회
		List<Devlog> devlogs = validator.validateAndGetDevlogs(dto.getDevlogIds(), user);

		TemplateType templateType;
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
			templateType = folder.getTemplate(); // 이미 TemplateType

		} else {
			// 개인 프로젝트: 폴더 금지, 템플릿 필수
			if (dto.getRetroFolderId() != null) {
				throw new IllegalArgumentException("개인 프로젝트에서는 회고 폴더 ID를 지정할 수 없습니다.");
			}
			if (dto.getTemplate() == null) {
				throw new IllegalArgumentException("개인 프로젝트에서는 템플릿이 필수입니다.");
			}
			templateType = dto.getTemplate();
		}

		// AI 초안 생성 요청
		Object aiContent = requestAIDraft(devlogs, templateType);

		return RetroMapper.toDraftDto(templateType, aiContent);
	}

	private Object requestAIDraft(List<Devlog> devlogs, TemplateType template) {
		try {
			// AI 클라이언트를 통한 실제 AI 요청
			Object aiContent = retroAIClient.generateRetro(devlogs, template.name());

			log.info("AI 회고 초안 생성 완료: 템플릿={}, 개발일지 수={}", template, devlogs.size());
			return aiContent;

		} catch (RestClientException e) {
			// 외부(FastAPI) 통신 실패
			log.error("AI 회고 초안 생성 실패 (통신): {}", e.getMessage(), e);
			throw new RuntimeException("AI 서버와 통신에 실패했습니다.", e);
		} catch (Exception e) {
			// 기타 내부 예외
			log.error("AI 회고 초안 생성 실패 (내부): {}", e.getMessage(), e);
			throw new RuntimeException("회고 초안 생성 중 오류가 발생했습니다.", e);
		}
	}

	public void createRetro(Long userId, RetroCreateRequestDto dto) {
		User user = validator.validateUser(userId);
		RetroProject project = validator.validateRetroProject(dto.getRetroProjectId());
		validator.validateRetroProjectOwnership(project, user);

		RetroFolder folder = null;

		if (project.getIsTeam()) {
			// 팀 프로젝트: 기존 폴더 사용
			if (dto.getRetroFolderId() == null) {
				throw new IllegalArgumentException("팀 프로젝트에서는 회고 폴더 ID가 필수입니다.");
			}

			folder = validator.validateRetroFolder(dto.getRetroFolderId());
			validator.validateFolderOwnership(folder, project);

		} else {
			// 개인 프로젝트: 동적으로 RetroFolder 생성
			if (dto.getRetroFolderId() != null) {
				throw new IllegalArgumentException("개인 프로젝트에서는 회고 폴더 ID를 지정할 수 없습니다.");
			}
			if (dto.getTitle() == null || dto.getTitle().trim().isEmpty()) {
				throw new IllegalArgumentException("개인 프로젝트에서는 제목이 필수입니다.");
			}
			if (dto.getTemplate() == null) {
				throw new IllegalArgumentException("개인 프로젝트에서는 템플릿이 필수입니다.");
			}

			// 개인용 RetroFolder 생성 (title, description, template 저장)
			folder = RetroFolder.create(project, dto.getTitle(), dto.getDescription(), dto.getTemplate());
			retroFolderRepository.save(folder);
		}

		// 회고 생성 (항상 folder 연결)
		Retro retro = Retro.create(project, folder, user, dto.getContent());
		retroRepository.save(retro);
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
			// if (retroFolderId != null) {
			// 	throw new IllegalArgumentException("개인 프로젝트에서는 회고 폴더를 지정할 수 없습니다.");
			// }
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

		RetroFolder folder = retro.getRetroFolder();
		if (retro.getRetroProject().getIsTeam()) {
			// 팀 프로젝트: content만 수정
			if (dto.getTitle() != null || dto.getDescription() != null) {
				throw new IllegalArgumentException("팀 프로젝트에서는 제목과 설명을 수정할 수 없습니다.");
			}
			// content만 업데이트
			retro.updateContent(dto.getContent());

		} else {
			// 개인 프로젝트: RetroFolder의 title, description 수정 + content 수정
			if (dto.getTitle() != null || dto.getDescription() != null) {
				folder.update(
					dto.getTitle() != null ? dto.getTitle() : folder.getTitle(),
					dto.getDescription() != null ? dto.getDescription() : folder.getDescription(),
					folder.getTemplate()
				);
			}
			// content 업데이트
			retro.updateContent(dto.getContent());
		}

		return new RetroUpdateResponseDto(retro.getRetroId());
	}

	public void deleteRetro(Long userId, Long retroId) {
		User user = validator.validateUser(userId);
		Retro retro = validator.validateRetro(retroId);
		validator.validateRetroOwnership(retro, user);

		// 개인 프로젝트의 경우 RetroFolder도 삭제 (동적 생성된 것이므로)
		if (!retro.getRetroProject().getIsTeam()) {
			RetroFolder folder = retro.getRetroFolder();
			retroRepository.delete(retro);
			retroFolderRepository.delete(folder);
		} else {
			// 팀 프로젝트는 회고만 삭제 (폴더는 유지)
			retroRepository.delete(retro);
		}
	}
}