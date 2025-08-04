package com.loggle.backend.domain.user.mapper;

import com.loggle.backend.domain.user.dto.UserResponseDto;
import com.loggle.backend.domain.user.dto.UserUpdateDto;
import com.loggle.backend.domain.user.entity.User;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {

    UserResponseDto toDto(User user);

    UserUpdateDto toUpdateDto(User user);
}
