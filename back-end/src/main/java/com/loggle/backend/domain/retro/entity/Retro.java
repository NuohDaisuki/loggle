package com.loggle.backend.domain.retro.entity;

import org.hibernate.annotations.Type;

import com.loggle.backend.domain.retrofolder.entity.RetroFolder;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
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
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "retrospect") // 테이블명 변경
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Retro extends BaseEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long retroId;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "retro_project_id", nullable = false)
	private RetroProject retroProject;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "retro_folder_id")
	private RetroFolder retroFolder; // nullable (개인 프로젝트는 null)

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	// content 필드 타입을 명확히 해야 합니다 (JSONB로 저장하려면)
	@Type(JsonBinaryType.class)
	@Column(columnDefinition = "jsonb")
	private Object content;

	// title, description, template 필드 제거 (DB에 없음)

	public static Retro create(RetroProject retroProject, RetroFolder retroFolder, User user, Object content) {
		return Retro.builder()
			.retroProject(retroProject)
			.retroFolder(retroFolder)
			.user(user)
			.content(content) // content 추가
			.build();
	}

	// content 업데이트 메서드 추가
	public void updateContent(Object content) {
		this.content = content;
	}
}