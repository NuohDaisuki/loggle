package com.loggle.backend.domain.devlogproject.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.loggle.backend.domain.devlogproject.entity.RepoInfo;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class DevlogProjectResponseDto {
	private String message;
	private Long devlogProjectId;
	private String name;
	private String description;
	private LocalDateTime createdAt;
	private LocalDateTime lastDevlogAt;
	private LocalDateTime lastCommitAt;
	private boolean isWrittenToday;
	private List<RepoInfo> repositories;
}
