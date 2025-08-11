package com.loggle.backend.domain.retromember.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.domain.user.entity.User;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "retrospective_member")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@IdClass(RetroMemberId.class)
public class RetroMembers {

	@Id
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Id
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "retro_project_id", nullable = false)
	private RetroProject retroProject;

	@Column(name = "is_leader", nullable = false)
	private boolean isLeader;

	@CreationTimestamp
	@Column(name = "joined_at", nullable = false, updatable = false)
	private LocalDateTime joinedAt;

	// 정적 팩토리 메서드
	public static RetroMembers create(User user, RetroProject retroProject, boolean isLeader) {
		return RetroMembers.builder()
			.user(user)
			.retroProject(retroProject)
			.isLeader(isLeader)
			.build();
	}

	public void updateLeader() {
		this.isLeader = !this.isLeader;
	}
}