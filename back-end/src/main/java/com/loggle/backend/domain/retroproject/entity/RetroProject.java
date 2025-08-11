package com.loggle.backend.domain.retroproject.entity;

import java.util.List;

import com.loggle.backend.domain.retromember.entity.RetroMembers;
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

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "owner_id", nullable = false)
	private User owner;

	private String title;

	private String description;

	@Column(name = "is_team", nullable = false)
	private Boolean isTeam;

	@OneToMany(mappedBy = "retroProject", fetch = FetchType.LAZY)
	private List<RetroMembers> retrospectiveMembers;

	// 정적 팩토리 메서드
	public static RetroProject create(User owner, String title, String description, Boolean isTeam) {
		return RetroProject.builder()
			.owner(owner)
			.title(title)
			.description(description)
			.isTeam(isTeam)
			.build();
	}

	public void update(String title, String description) {
		this.title = title;
		this.description = description;
	}
}
