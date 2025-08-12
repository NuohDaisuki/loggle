package com.loggle.backend.domain.devlog.entity;

import static jakarta.persistence.FetchType.*;

import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.BaseEntity;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Devlog extends BaseEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long devlogId;

	@ManyToOne(fetch = LAZY)
	@JoinColumn(name = "devlog_project_id", nullable = false)
	private DevlogProject devlogProject;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	private String title;

	private String content;

	public static Devlog create(String title, String content, DevlogProject project, User user) {
		return Devlog.builder()
			.title(title)
			.content(content)
			.devlogProject(project)
			.user(user)
			.build();
	}

	public void update(String title, String content) {
		this.title = title;
		this.content = content;
	}
}
