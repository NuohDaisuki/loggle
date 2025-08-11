package com.loggle.backend.global.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.loggle.backend.domain.auth.handler.CustomSuccessHandler;
import com.loggle.backend.domain.auth.jwt.JwtAuthenticationFilter;
import com.loggle.backend.domain.auth.jwt.JwtTokenProvider;
import com.loggle.backend.domain.auth.service.CustomOAuth2UserService;

import lombok.RequiredArgsConstructor;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

	private final JwtTokenProvider jwtTokenProvider;
	private final CustomOAuth2UserService customOAuth2UserService;

	@Bean
	public SecurityFilterChain filterChain(HttpSecurity http, CustomSuccessHandler customSuccessHandler) throws
		Exception {
		http
			// CSRF 비활성화
			.csrf(AbstractHttpConfigurer::disable)

			// Form 로그인 방식 비활성화
			.formLogin(AbstractHttpConfigurer::disable)

			// HTTP Basic 인증 방식 비활성화
			.httpBasic(AbstractHttpConfigurer::disable)

			// oauth2
			.oauth2Login((oauth2) -> oauth2
				.userInfoEndpoint((userInfoEndpointConfig) -> userInfoEndpointConfig
					.userService(customOAuth2UserService))
				.successHandler(customSuccessHandler))
			.authorizeHttpRequests(auth -> auth
				.requestMatchers(
					"/swagger-ui.html",
					"/swagger-ui/**",
					"/v3/api-docs/**",
					"/swagger-resources/**",
					"/api/v1/auth/**",
					"/api/v1/health",
					"/oauth2/**", "/login/**"
				).permitAll()
				.anyRequest().authenticated()
			)
			.addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}

	@Bean
	public JwtAuthenticationFilter jwtAuthenticationFilter() {
		return new JwtAuthenticationFilter(jwtTokenProvider);
	}

	// @Bean
	// public DefaultOAuth2UserService defaultOAuth2UserService() {
	// 	return new DefaultOAuth2UserService();
	// }
}
