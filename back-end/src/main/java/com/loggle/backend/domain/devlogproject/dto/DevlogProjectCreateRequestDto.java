package com.loggle.backend.domain.devlogproject.dto;

import java.util.List;

import com.loggle.backend.domain.devlogproject.entity.RepoInfo;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DevlogProjectCreateRequestDto {
	private String name;
	private String description;
	private List<RepoInfo> repositories;
}
