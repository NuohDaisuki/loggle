package com.loggle.backend.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "구글 로그인 사용자 정보 DTO")
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class GoogleUserInfoDto {

    @Schema(description = "구글 고유 사용자 ID", example = "11223344556677889900")
    public String sub;

    @Schema(description = "사용자 이메일", example = "user@gmail.com")
    public String email;

    @Schema(description = "이메일 인증 여부", example = "true")
    public Boolean emailVerified;
}
