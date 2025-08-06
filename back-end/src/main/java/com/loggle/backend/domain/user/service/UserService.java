package com.loggle.backend.domain.user.service;

import com.loggle.backend.domain.user.dto.UserResponseDto;
import com.loggle.backend.domain.user.dto.UserUpdateDto;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.domain.user.mapper.UserMapper;
import com.loggle.backend.domain.user.repository.UserRepository;
import com.loggle.backend.global.util.EntityValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final EntityValidator entityValidator;

    public UserResponseDto getMyUserInfo(Long userId) {
        User user = userRepository.findByUserId(userId);
        return userMapper.toDto(user);
    }

    @Transactional
    public void updateUser(Long userId, UserUpdateDto dto) {
        User user = entityValidator.validateUser(userId);

        if (dto.getNickname() != null) {
            user.updateNickname(dto.getNickname());
        }
        if (dto.getProfile() != null) {
            user.updateProfile(dto.getProfile());
        }
        // Spring Data JPA는 트랜잭션 범위 안에서 조회한 엔티티 객체의 필드 값이 바뀌면,
        // 트랜잭션 커밋 시 자동으로 UPDATE 쿼리를 실행해줘
        // 즉, 레포지토리.save 안해도 자동으로 해줌!
    }

    public void deleteUser(Long userId) {
        User user = entityValidator.validateUser(userId);

        userRepository.delete(user);
    }
}
