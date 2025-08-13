package com.loggle.backend.domain.git.dto;

import com.loggle.backend.domain.git.entity.GitToken;
import com.loggle.backend.domain.git.type.GitType;
import com.loggle.backend.global.util.MaskingUtil;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "깃 토큰 조회 응답")
public class GitTokenResponseDto {

	private Long tokenId;
	private GitType type;
	private String accessToken;

	public static GitTokenResponseDto from(GitToken token) {
		return GitTokenResponseDto.builder()
			.tokenId(token.getTokenId())
			.type(token.getType())
			.accessToken(MaskingUtil.maskTokenTail4(token.getAccessToken()))
			.build();
	}
}
