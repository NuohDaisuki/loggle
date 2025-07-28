package com.loggle.backend.domain.user.service;

import com.loggle.backend.domain.user.dto.UserCreateRequestDto;
import com.loggle.backend.domain.user.dto.UserUpdateRequestDto;
import com.loggle.backend.domain.user.dto.UserResponseDto;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.domain.user.mapper.UserMapper;
import com.loggle.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public UserResponseDto createUser(UserCreateRequestDto dto) {
        // 이미 등록된 유저면 무시하거나 예외 처리할 수 있음
        User user = User.create(dto.getEmail(), dto.getNickname(), dto.getProfile());
        return userMapper.toDto(userRepository.save(user));
    }

    public UserResponseDto getMyUserInfo(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        return userMapper.toDto(user);
    }

    public UserResponseDto updateUser(Long userId, UserUpdateRequestDto dto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        if (dto.getNickname() != null) user.updateNickname(dto.getNickname());
        if (dto.getProfile() != null) user.updateProfile(dto.getProfile());

        return userMapper.toDto(user);
    }

    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        userRepository.delete(user);
    }

}
