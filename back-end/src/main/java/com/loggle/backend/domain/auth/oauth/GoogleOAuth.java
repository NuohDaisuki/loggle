package com.loggle.backend.domain.auth.oauth;

import com.loggle.backend.domain.auth.dto.GoogleUserInfoDto;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class GoogleOAuth implements SocialOAuth {

	private final GoogleUserInfoDto userInfo;

	@Override
	public String getProvider() {
		return "google";
	}

	@Override
	public String getProviderId() {
		return userInfo.getSub();
	}

	@Override
	public String getEmail() {
		return userInfo.getEmail();
	}

	@Override
	public String getName() {
		return userInfo.getName();
	}
}
