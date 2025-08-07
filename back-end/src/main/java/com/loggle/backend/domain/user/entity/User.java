package com.loggle.backend.domain.user.entity;

import com.loggle.backend.global.util.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users",
	uniqueConstraints = {
		@UniqueConstraint(name = "uk_provider_provider_id", columnNames = {"provider", "provider_id"})
	})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class User extends BaseEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long userId;

	@Column(nullable = false)
	private String email;

	@Column(nullable = false)
	private String nickname;

	private String profile; // 프로필 URL 또는 경로 (nullable)

	@Column(nullable = false)
	private String provider;

	@Column(nullable = false)
	private String providerId;

	// == 생성자 팩토리 ==
	public static User create(String email, String nickname, String profile, String provider, String providerId) {
		return User.builder()
			.email(email)
			.nickname(nickname)
			.profile(profile) // null이면 null 그대로 들어감
			.provider(provider)
			.providerId(providerId)
			.build();
	}

	// == 수정 로직 ==
	public void updateNickname(String nickname) {
		this.nickname = nickname;
	}

	public void updateProfile(String profile) {
		this.profile = profile;
	}
}
