package com.loggle.backend.domain.user.mapper;

import org.mapstruct.Mapper;

import com.loggle.backend.domain.user.dto.UserResponseDto;
import com.loggle.backend.domain.user.entity.User;

@Mapper(componentModel = "spring")
public interface UserMapper {

	UserResponseDto toDto(User user);
}
