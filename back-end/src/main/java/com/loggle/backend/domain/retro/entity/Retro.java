package com.loggle.backend.domain.retro.entity;

import org.hibernate.annotations.Type;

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
public class Retro extends BaseEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long retroId;

	@Column(nullable = false)
	private String title;

	private String description;

	private String template; // KPT, TIL, CSS, NONE

	@Type(JsonBinaryType.class)
	@Column(columnDefinition = "jsonb", nullable = false)
	private Object content; // 템플릿별 다른 구조

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "retro_project_id", nullable = false)
	private RetroProject retroProject;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "retro_folder_id")
	private RetroFolder retroFolder; // 팀 프로젝트용, 개인은 null

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = false)
	private User user; // 작성자

	public static Retro create(String title, String description, String template, Object content,
		RetroProject retroProject, RetroFolder retroFolder, User user) {
		return Retro.builder()
			.title(title)
			.description(description)
			.template(template)
			.content(content)
			.retroProject(retroProject)
			.retroFolder(retroFolder)
			.user(user)
			.build();
	}

	public void update(String title, String description, Object content) {
		if (title != null)
			this.title = title;
		if (description != null)
			this.description = description;
		this.content = content;
	}

	public void updateContentOnly(Object content) {
		this.content = content;
	}
}