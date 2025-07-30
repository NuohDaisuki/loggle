package com.loggle.backend.domain.devlog.mapper;

import java.util.List;

import com.loggle.backend.domain.devlog.dto.DevlogResponseDto;
import com.loggle.backend.domain.devlog.dto.TagDto;
import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.entity.Tag;

public class DevlogMapper {

	public static DevlogResponseDto toDto(Devlog devlog, List<Tag> tags) {
		return DevlogResponseDto.builder()
			.devlogId(devlog.getDevlogId())
			.projectId(devlog.getDevlogProject().getDevlogProjectId())
			.title(devlog.getTitle())
			.content(devlog.getContent())
			.tags(tags.stream().map(tag -> new TagDto(tag.getTagId(), tag.getName())).toList())
			.createdAt(devlog.getCreatedAt())
			.updatedAt(devlog.getUpdatedAt())
			.build();
	}
}
