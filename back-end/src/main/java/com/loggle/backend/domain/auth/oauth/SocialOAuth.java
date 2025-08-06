package com.loggle.backend.domain.auth.oauth;

public interface SocialOAuth {

	String getProvider();

	String getProviderId();

	String getEmail();

	String getName();
}
