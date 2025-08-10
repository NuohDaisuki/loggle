package com.loggle.backend.domain.retro.mapper;

import java.util.Map;

import com.loggle.backend.domain.retro.dto.RetroAIDraftResponseDto;
import com.loggle.backend.domain.retro.dto.RetroDetailResponseDto;
import com.loggle.backend.domain.retro.dto.RetroListResponseDto;
import com.loggle.backend.domain.retro.entity.Retro;
import com.loggle.backend.domain.retrofolder.type.TemplateType;

public class RetroMapper {

	public static RetroListResponseDto toListDto(Retro retro) {
		return RetroListResponseDto.builder()
			.retroId(retro.getRetroId())
			.title(retro.getRetroFolder().getTitle())
			.authorId(retro.getUser().getUserId())
			.createdAt(retro.getCreatedAt())
			.build();
	}

	public static RetroDetailResponseDto toDetailDto(Retro retro) {
		return RetroDetailResponseDto.builder()
			.retroId(retro.getRetroId())
			.retroProjectId(retro.getRetroProject().getRetroProjectId())
			.retroFolderId(retro.getRetroFolder() != null ? retro.getRetroFolder().getRetroFolderId() : null)
			.isTeam(retro.getRetroProject().getIsTeam())
			.title(retro.getRetroFolder().getTitle())
			.description(retro.getRetroFolder().getDescription())
			.template(retro.getRetroFolder().getTemplate())
			.content(retro.getContent())
			.createdAt(retro.getCreatedAt())
			.updatedAt(retro.getUpdatedAt())
			.build();
	}

	public static RetroAIDraftResponseDto toDraftDto(TemplateType template, Object aiContent) {
		return RetroAIDraftResponseDto.builder()
			.template(template)
			.aiRetro(aiContent)
			.build();
	}

	// 템플릿별 AI 응답 생성 헬퍼
	public static Object createAIContentByTemplate(TemplateType template, String aiResponse) {
		switch (template) {
			case KPT:
				return Map.of(
					"keep", extractSection(aiResponse, "keep"),
					"problem", extractSection(aiResponse, "problem"),
					"try", extractSection(aiResponse, "try")
				);
			case TIL:
				return Map.of(
					"today", extractSection(aiResponse, "today"),
					"insight", extractSection(aiResponse, "insight"),
					"learned", extractSection(aiResponse, "learned")
				);
			case CSS:
				return Map.of(
					"continue", extractSection(aiResponse, "continue"),
					"stop", extractSection(aiResponse, "stop"),
					"start", extractSection(aiResponse, "start")
				);
			case NONE:
			default:
				return Map.of("text", aiResponse);
		}
	}

	private static String extractSection(String aiResponse, String section) {
		// AI 응답에서 특정 섹션 추출 (실제 구현 시 AI 응답 파싱 로직 필요)
		return "AI가 생성한 " + section + " 내용"; // 임시
	}
}