package com.loggle.backend.domain.devlogproject.dto;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.List;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class DevlogProjectResponseDto {
	private Long devlogProjectId;
	private String title;
	private String description;
	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;
	private OffsetDateTime lastDevlogAt;
	private OffsetDateTime lastCommitAt;
	private boolean isWrittenToday;
	private List<RepoInfoDto> repositories;
}
