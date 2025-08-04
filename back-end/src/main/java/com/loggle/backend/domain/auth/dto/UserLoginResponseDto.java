package com.loggle.backend.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Schema(description = "소셜 로그인 응답")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserLoginResponseDto {

    @Schema(description = "액세스 토큰 만료 시간 (초 단위)", example = "1800")
    private int accessTokenExpiresIn;

    @Schema(description = "첫 사용자 유무", example = "false")
    private boolean isFirst;

    public static UserLoginResponseDto create(int accessTokenExpiresIn, boolean isFirst) {
        return new UserLoginResponseDto(accessTokenExpiresIn, isFirst);
    }
}
