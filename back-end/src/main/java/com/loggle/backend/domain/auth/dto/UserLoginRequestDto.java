package com.loggle.backend.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "소셜 로그인 사용자 회원가입 요청")
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class UserLoginRequestDto {

    @Schema(description = "사용자 이메일", example = "user@example.com")
    @NotBlank(message = "이메일은 필수입니다.")
    @Email(message = "이메일 형식이 올바르지 않습니다.")
    private String email;

    @Schema(description = "사용자 닉네임", example = "loggleDev")
    @NotBlank(message = "닉네임은 필수입니다.")
    @Size(max = 20, message = "닉네임은 20자 이내여야 합니다.")
    private String nickname;

    @Schema(description = "프로필 이미지 URL", example = "https://example.com/profile.jpg")
    @Size(max = 255, message = "프로필 이미지는 255자 이내여야 합니다.")
    private String profile;

    @Schema(description = "OAuth 제공자", example = "google")
    @NotBlank(message = "OAuth 제공자는 필수입니다.")
    private String provider;

    @Schema(description = "OAuth 제공자 ID", example = "11223344556677889900")
    @NotBlank(message = "OAuth 제공자 ID는 필수입니다.")
    private String providerId;
}
