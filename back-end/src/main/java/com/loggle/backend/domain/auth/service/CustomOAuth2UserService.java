package com.loggle.backend.domain.auth.service;

import java.util.Map;
import java.util.Optional;

import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import com.loggle.backend.domain.auth.oauth.CustomOAuth2User;
import com.loggle.backend.domain.auth.oauth.OAuthFactory;
import com.loggle.backend.domain.auth.oauth.SocialOAuth;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.domain.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService implements OAuth2UserService<OAuth2UserRequest, OAuth2User> {

	private final UserRepository userRepository;
	private final DefaultOAuth2UserService defaultOAuth2UserService;

	// 구글에서 받은 accessToken을 기반으로 사용자 정보를 요청
	@Override
	public OAuth2User loadUser(OAuth2UserRequest userRequest) {

		OAuth2User oAuth2User = defaultOAuth2UserService.loadUser(userRequest);

		String provider = userRequest.getClientRegistration().getRegistrationId(); // google
		Map<String, Object> attributes = oAuth2User.getAttributes(); // 사용자 정보

		SocialOAuth socialUser = OAuthFactory.from(provider, attributes);
		Optional<User> userOpt = userRepository.findByEmail(socialUser.getEmail());

		return CustomOAuth2User.of(
			userOpt.map(User::getUserId).orElse(null),
			socialUser.getEmail(),
			socialUser.getProvider(),
			socialUser.getProviderId()
		);
	}
}