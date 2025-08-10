package com.loggle.backend.domain.retro.entity;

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
public class RetroFolder extends BaseEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long retroFolderId;

	@Column(nullable = false)
	private String name;

	@Column(nullable = false)
	private String template; // KPT, TIL, CSS, NONE

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "retro_project_id", nullable = false)
	private RetroProject retroProject;

	public static RetroFolder create(String name, String template, RetroProject retroProject) {
		return RetroFolder.builder()
			.name(name)
			.template(template)
			.retroProject(retroProject)
			.build();
	}

	public void update(String name, String template) {
		this.name = name;
		this.template = template;
	}
}