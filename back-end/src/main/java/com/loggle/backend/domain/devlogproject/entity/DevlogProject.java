package com.loggle.backend.domain.devlogproject.entity;

import java.time.OffsetDateTime;
import java.util.List;

import org.hibernate.annotations.Type;

import com.loggle.backend.domain.devlogproject.dto.RepoInfoDto;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.BaseEntity;
import com.vladmihalcea.hibernate.type.json.JsonBinaryType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class DevlogProject extends BaseEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long devlogProjectId;

	private String title;

	private String description;

	private OffsetDateTime lastDevlogAt;

	private OffsetDateTime lastCommitAt;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	// 레포지토리 리스트 (JSONB로 저장)
	@Type(JsonBinaryType.class)
	@Column(columnDefinition = "jsonb")
	private List<RepoInfoDto> repositories;

	// == 팩토리 ==
	public static DevlogProject create(String title, String description, User user, List<RepoInfoDto> repositories) {
		return DevlogProject.builder()
			.title(title)
			.description(description)
			.user(user)
			.repositories(repositories)
			.build();
	}

	// == 수정 로직 ==
	public void update(String title, String description, List<RepoInfoDto> repositories) {
		this.title = title;
		this.description = description;
		this.repositories = repositories;
	}

	public void updateLastCommitAt(OffsetDateTime lastCommitAt) {
		this.lastCommitAt = lastCommitAt;
	}

	public void updateLastDevlogAt(OffsetDateTime lastDevlogAt) {
		this.lastDevlogAt = lastDevlogAt;
	}
}
