package com.loggle.backend.domain.user;

import com.loggle.backend.domain.user.dto.UserCreateRequestDto;
import com.loggle.backend.domain.user.dto.UserUpdateRequestDto;
import com.loggle.backend.domain.user.dto.UserResponseDto;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.domain.user.mapper.UserMapper;
import com.loggle.backend.domain.user.repository.UserRepository;
import com.loggle.backend.domain.user.service.UserService;
import com.loggle.backend.global.util.EntityValidator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mapstruct.factory.Mappers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

/**
Service 단에서는 유효성 검증 실패 케이스를 따로 테스트하지 않아도 돼,
왜냐하면 그건 Controller + Spring Validation 시스템의 역할
*/
@ExtendWith(MockitoExtension.class)
 class UserServiceTest {
    @Mock
    private UserRepository userRepository;
    @Mock
    private UserMapper userMapper;
    @Mock
    private EntityValidator entityValidator;
    @InjectMocks
    private UserService userService;

    @Test
    @DisplayName("유저 생성 성공")
    void createUser_success() {
        /** given : 유저 생성 요청 DTO와 기대되는 User 객체 준비 */
        UserCreateRequestDto requestDto = new UserCreateRequestDto("test@example.com", "코드캣", null);
        // 실제 저장될 User 엔티티를 create() 팩토리 메서드로 생성
        User user = User.create(requestDto.getEmail(), requestDto.getNickname(), requestDto.getProfile());
        // 기대되는 응답 DTO를 미리 만들어 둠 (매퍼가 반환할 것)
        UserResponseDto responseDto = new UserResponseDto(1L, user.getEmail(), user.getNickname(), user.getProfile());

        // mock 설정 (Mockito)
        // 이메일 중복이 아니라고 가정 (→ 중복 예외 없이 통과).
        when(userRepository.existsByEmail(requestDto.getEmail())).thenReturn(false);
        // 실제 DB 저장은 안되니까, save()가 user 객체를 반환하도록 설정.
        when(userRepository.save(any(User.class))).thenReturn(user);
        // 매퍼도 mock이라서 user를 UserResponseDto로 매핑하도록 지정.
        when(userMapper.toDto(any(User.class))).thenReturn(responseDto);

        /** when : 테스트 대상인 UserService의 createUser() 호출 */
        UserResponseDto response = userService.createUser(requestDto);

        /** then : 반환된 응답 DTO가 우리가 예상한 값과 일치하는지 검증*/
        assertThat(response.getEmail()).isEqualTo("test@example.com");
        assertThat(response.getNickname()).isEqualTo("코드캣");
        assertThat(response.getProfile()).isNull();

        // 이메일 중복 체크가 정확히 1번 호출되었는지, 실제 save 메서드가 정확히 1번 실행되었는지 확인
        verify(userRepository, times(1)).existsByEmail(requestDto.getEmail());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("유저 생성 실패 - 이메일 중복")
    void createUser_fail_emailDuplicate() {
        // given : 테스트에 사용할 요청 객체 준비, 이메일이 중복된 상황을 만들기 위함
        UserCreateRequestDto requestDto = new UserCreateRequestDto("test@example.com", "코드캣", null);

        // userRepository.existsByEmail()이 호출되면 true를 반환하도록 설정.
        // 즉, "이미 존재하는 이메일" 상태를 가짜로 만들어줌 (mocking).
        when(userRepository.existsByEmail(requestDto.getEmail())).thenReturn(true);

        // when & then
        assertThatThrownBy(() -> userService.createUser(requestDto))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("이미 등록된 이메일입니다.");

        verify(userRepository, times(1)).existsByEmail(requestDto.getEmail());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("유저 조회 성공")
    void getMyUserInfo_success() {
        // given : 유저 하나 생성 (기대값) 준비
        Long userId = 1L;
        User user = User.create("test@example.com", "코드캣", null);
        UserResponseDto responseDto = new UserResponseDto(userId, user.getEmail(), user.getNickname(), user.getProfile());

        when(entityValidator.validateUser(userId)).thenReturn(user);
        when(userMapper.toDto(any(User.class))).thenReturn(responseDto);

        // when : 실행
        UserResponseDto response = userService.getMyUserInfo(userId);

        // then : 검증
        assertThat(response.getEmail()).isEqualTo("test@example.com");
        assertThat(response.getNickname()).isEqualTo("코드캣");
        assertThat(response.getProfile()).isNull();
        verify(entityValidator, times(1)).validateUser(userId);
    }

    @Test
    @DisplayName("유저 조회 실패 - 존재하지 않음")
    void getUserInfo_fail_notFound() {
        // given
        Long userId = 999L;
        when(entityValidator.validateUser(userId)).thenThrow(new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        // when & then
        assertThrows(IllegalArgumentException.class, () -> userService.getMyUserInfo(userId));
    }

    @Test
    @DisplayName("유저 수정 성공 - 닉네임만")
    void updateUser_nicknameOnly() {
        /** given : 기존 유저가 있고, 닉네임만 변경하려는 요청이 들어온 상황 */
        Long userId = 1L;
        User user = User.create("user@example.com", "OldNick", null);
        // 유저 검증기에서 정상적으로 유저를 찾아온다고 가정
        when(entityValidator.validateUser(userId)).thenReturn(user);

        // 닉네임만 변경 요청
        UserUpdateRequestDto dto = new UserUpdateRequestDto("NewNick", null);
        // 테스트 코드에서 이 userMapper.toDto()에 대한 when(...) 설정을 하지 않았기 때문에 null이 반환됨.. 추가하자!
        when(userMapper.toDto(user)).thenReturn(
                new UserResponseDto(userId, user.getEmail(), "NewNick", user.getProfile())
        );

        /** when */
        UserResponseDto response = userService.updateUser(userId, dto);

        /** then : 닉네임이 새 값으로 변경되었는지 확인 */
        assertThat(response.getNickname()).isEqualTo("NewNick");
    }

    @Test
    @DisplayName("유저 수정 성공 - 프로필만")
    void updateUser_profileOnly() {
        // given
        Long userId = 1L;
        User user = User.create("user@example.com", "닉네임", null);
        when(entityValidator.validateUser(userId)).thenReturn(user);

        UserUpdateRequestDto dto = new UserUpdateRequestDto(null, "http://image.url");
        when(userMapper.toDto(user)).thenReturn(
                new UserResponseDto(userId, user.getEmail(), user.getNickname(), "http://image.url")
        );

        // when
        UserResponseDto response = userService.updateUser(userId, dto);

        // then
        assertThat(response.getProfile()).isEqualTo("http://image.url");
    }

    @Test
    @DisplayName("유저 수정 실패 - 존재하지 않음")
    void updateUser_fail_notFound() {
        // given
        Long userId = 999L;
        UserUpdateRequestDto dto = new UserUpdateRequestDto("닉네임", "http://profile.url");
        // entityValidator가 예외를 던지도록 설정 (유저 없음)
        when(entityValidator.validateUser(userId))
                .thenThrow(new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        // when & then : 예외가 발생해야 하며, 매핑 로직은 호출되지 않아야 함
        assertThrows(IllegalArgumentException.class, () -> userService.updateUser(userId, dto));
        verify(userMapper, never()).toDto(any()); // 매핑은 일어나지 않아야 함
    }


    @Test
    @DisplayName("유저 삭제 성공")
    void deleteUser_success() {
        // given
        Long userId = 1L;
        User user = User.create("test@example.com", "코드캣", null);
        // 유저가 정상적으로 조회됨
        when(entityValidator.validateUser(userId)).thenReturn(user);

        // when
        userService.deleteUser(userId);

        // then : userRepository.delete()가 정확히 1번 호출되었는지 확인
        verify(userRepository, times(1)).delete(user);
    }

    @Test
    @DisplayName("유저 삭제 실패 - 존재하지 않음")
    void deleteUser_fail_notFound() {
        // given
        Long userId = 999L;
        // entityValidator가 예외 발생
        when(entityValidator.validateUser(userId))
                .thenThrow(new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        // when & then: 예외 발생하고, 실제 삭제는 일어나지 않아야 함
        assertThrows(IllegalArgumentException.class, () -> userService.deleteUser(userId));
        verify(userRepository, never()).delete(any()); // 삭제도 되면 안됨
    }


}
