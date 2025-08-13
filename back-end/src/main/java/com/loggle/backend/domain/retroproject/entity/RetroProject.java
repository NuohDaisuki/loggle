package com.loggle.backend.domain.retroproject.entity;

import static jakarta.persistence.FetchType.*;

import java.util.List;

import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.retromember.entity.RetroMembers;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "retrospective_project")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class RetroProject extends BaseEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long retroProjectId;

	@ManyToOne(fetch = LAZY)
	@JoinColumn(name = "owner_id", nullable = false)
	private User owner;

	private String title;

	// private String description;

	@Column(name = "is_team", nullable = false)
	private Boolean isTeam;

	@OneToMany(mappedBy = "retroProject", fetch = LAZY)
	private List<RetroMembers> retrospectiveMembers;

	@ManyToOne(fetch = LAZY)
	@JoinColumn(name = "devlog_project_id") // nullable = true
	private DevlogProject devlogProject;

	// 정적 팩토리 메서드
	public static RetroProject createPersonal(User owner, String title, DevlogProject devlogProject) {
		if (devlogProject == null) {
			throw new IllegalArgumentException("개인 회고는 devlogProject가 필요합니다.");
		}
		return RetroProject.builder()
			.owner(owner)
			.title(title)
			.isTeam(false)
			.devlogProject(devlogProject)
			.build();
	}

	public static RetroProject createTeam(User owner, String title) {
		return RetroProject.builder()
			.owner(owner)
			.title(title)
			.isTeam(true)
			.devlogProject(null)
			.build();
	}

	public void updateTeam(String title) {
		if (!this.isTeam) {
			throw new IllegalStateException("개인 회고는 updateTeam을 사용할 수 없습니다.");
		}
		this.title = title;
		if (this.devlogProject != null) {
			throw new IllegalStateException("팀 회고는 devlogProject를 가질 수 없습니다.");
		}
	}

	public void updatePersonal(String title, DevlogProject newDevlogProject) {
		if (this.isTeam) {
			throw new IllegalStateException("팀 회고는 updatePersonal을 사용할 수 없습니다.");
		}
		if (newDevlogProject == null) {
			throw new IllegalArgumentException("개인 회고는 devlogProject가 필요합니다.");
		}
		this.title = title;
		this.devlogProject = newDevlogProject;
	}

}
