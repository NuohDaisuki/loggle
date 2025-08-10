package com.loggle.backend.domain.retro.entity;

import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.BaseEntity;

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
public class RetroProject extends BaseEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long retroProjectId;

	@Column(nullable = false)
	private String title;

	private String description;

	@Column(nullable = false)
	private Boolean isTeam; // 팀/개인 구분

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = false)
	private User user; // 프로젝트 생성자

	public static RetroProject create(String title, String description, Boolean isTeam, User user) {
		return RetroProject.builder()
			.title(title)
			.description(description)
			.isTeam(isTeam)
			.user(user)
			.build();
	}

	public void update(String title, String description) {
		this.title = title;
		this.description = description;
	}
}
