package com.loggle.backend.domain.retroproject.dto;

import com.loggle.backend.domain.user.entity.User;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "회고 멤버 DTO")
public class RetroMemberDto {

	private User user;
	private boolean isLeader;
}
