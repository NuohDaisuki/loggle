package com.loggle.backend.domain.devlogproject.entity;

import com.loggle.backend.domain.git.entity.GitToken;

import jakarta.persistence.CascadeType;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "git_devlog_project")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class GitDevlogProject {

	@EmbeddedId
	private GitDevlogProjectId id;

	@ManyToOne(fetch = FetchType.LAZY)
	@MapsId("devlogProjectId")
	@JoinColumn(name = "devlog_project_id")
	private DevlogProject devlogProject;

	@ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.REMOVE)
	@MapsId("tokenId")
	@JoinColumn(name = "token_id")
	private GitToken gitToken;

	public static GitDevlogProject create(DevlogProject devlogProject, GitToken token) {
		GitDevlogProjectId id = new GitDevlogProjectId(
			devlogProject.getDevlogProjectId(),
			token.getTokenId()
		);

		GitDevlogProject instance = new GitDevlogProject();
		instance.id = id;
		instance.devlogProject = devlogProject;
		instance.gitToken = token;

		return instance;
	}
}
