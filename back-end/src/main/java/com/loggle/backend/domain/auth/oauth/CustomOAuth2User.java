package com.loggle.backend.domain.auth.oauth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.loggle.backend.domain.auth.dto.GoogleUserInfoDto;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collection;
import java.util.List;
import java.util.Map;

@Getter
@RequiredArgsConstructor
public class CustomOAuth2User implements OAuth2User {

    private final String email;
    private final String provider;
    private final String providerId;

    @Override
    public Map<String, Object> getAttributes() {
        return Map.of();
    }

    // 수동으로 권한 부여
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_USER"));
    }

    @Override
    public String getName() {
        return provider + "_" + providerId;
    }

    // 정적 팩토리 메서드
    public static CustomOAuth2User of(String provider, OAuth2User oAuth2User) {
        Map<String, Object> attributes = oAuth2User.getAttributes();

        SocialOAuth socialOAuth = switch (provider.toLowerCase()) {
            case "google" -> {
                GoogleUserInfoDto dto = new ObjectMapper().convertValue(attributes, GoogleUserInfoDto.class);

                if (dto.getEmailVerified() == null || !dto.getEmailVerified()) {
                    throw new IllegalStateException("Google 계정의 이메일 인증이 완료되지 않았습니다.");
                }
                yield new GoogleOAuth(dto);
            }
            default -> throw new IllegalArgumentException("지원하지 않는 provider: " + provider);
        };

        return new CustomOAuth2User(
                socialOAuth.getEmail(),
                socialOAuth.getProvider(),
                socialOAuth.getProviderId()
        );
    }
}