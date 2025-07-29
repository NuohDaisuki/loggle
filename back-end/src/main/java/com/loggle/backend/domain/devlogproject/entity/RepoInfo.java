package com.loggle.backend.domain.devlogproject.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RepoInfo {
	private String type;  // e.g., "github", "gitlab"
	private String url;
}

