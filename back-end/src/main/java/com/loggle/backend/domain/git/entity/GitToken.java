package com.loggle.backend.domain.git.entity;

import static jakarta.persistence.FetchType.*;
import static lombok.AccessLevel.*;

import com.loggle.backend.domain.git.type.GitType;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.BaseEntity;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = PROTECTED)
@AllArgsConstructor
@Builder
@Table(
	uniqueConstraints = {
		@UniqueConstraint(columnNames = {"user_id", "name"})
	}
)
public class GitToken extends BaseEntity {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long tokenId;

	@Enumerated(EnumType.STRING)
	private GitType type;

	private String accessToken;

	private String name;

	@ManyToOne(fetch = LAZY)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	public static GitToken create(GitType type, String accessToken, String name, User user) {
		return GitToken.builder()
			.type(type)
			.accessToken(accessToken)
			.name(name)
			.user(user)
			.build();
	}

	public void update(GitType type, String accessToken, String name) {
		this.type = type;
		this.accessToken = accessToken;
		this.name = name;
	}
}
