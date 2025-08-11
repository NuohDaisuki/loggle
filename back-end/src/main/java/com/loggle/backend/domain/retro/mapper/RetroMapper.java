package com.loggle.backend.domain.retro.mapper;

import com.loggle.backend.domain.retro.dto.RetroAIDraftResponseDto;
import com.loggle.backend.domain.retro.dto.RetroDetailResponseDto;
import com.loggle.backend.domain.retro.dto.RetroListResponseDto;
import com.loggle.backend.domain.retro.entity.Retro;
import com.loggle.backend.domain.retrofolder.type.TemplateType;

public class RetroMapper {

	public static RetroListResponseDto toListDto(Retro retro) {
		// 팀 프로젝트: "{닉네임}님의 회고", 개인 프로젝트: 폴더의 title 그대로
		String displayTitle = retro.getRetroProject().getIsTeam()
			? retro.getUser().getNickname() + "님의 회고"
			: retro.getRetroFolder().getTitle();

		return RetroListResponseDto.builder()
			.retroId(retro.getRetroId())
			.title(displayTitle)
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

	public static RetroAIDraftResponseDto toDraftDto(TemplateType template, Object content) {
		return RetroAIDraftResponseDto.builder()
			.template(template)
			.content(content)
			.build();
	}

}