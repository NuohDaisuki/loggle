package com.loggle.backend.domain.user.entity;

import com.loggle.backend.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class User extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String nickname;

    private String profile; // 프로필 URL 또는 경로 (nullable)

    // == 생성자 팩토리 ==
    public static User create(String email, String nickname, String profile) {
        return User.builder()
                .email(email)
                .nickname(nickname)
                .profile(profile) // null이면 null 그대로 들어감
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
