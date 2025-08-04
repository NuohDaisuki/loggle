package com.loggle.backend.domain.retroproject.mapper;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.loggle.backend.domain.retroproject.dto.RetroMemberDto;
import com.loggle.backend.domain.retroproject.entity.RetroMembers;

@Component
public class RetroMembersMapper {

	public RetroMemberDto toDto(RetroMembers member) {
		return RetroMemberDto.builder()
			.user(member.getUser())
			.isLeader(member.isLeader())
			.build();
	}

	public List<RetroMemberDto> toDtoList(List<RetroMembers> members) {
		return members.stream().map(this::toDto).collect(Collectors.toList());
	}

}
