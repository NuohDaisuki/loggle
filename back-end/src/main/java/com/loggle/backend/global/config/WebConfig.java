package com.loggle.backend.global.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

	@Value("${front.base-url}")
	private String front_url;

	@Override
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/**")
			.allowedOrigins(front_url)
			.allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
			.allowedHeaders("*")        // 모든 헤더 허용
			.allowCredentials(true);    // 인증 정보 허용 (쿠키 등)
	}

	/*
	 * 모든 API 요청 전/후 로그 찍기, 인증 로직 등 구현할 수 있음
	 * @Override public void addInterceptors(InterceptorRegistry registry) {
	 * 	registry.addInterceptor(new LoggingInterceptor())
	 * 		.addPathPatterns("/api/**");
	 * }
	 */
}
