package com.loggle.backend.global.util;

import java.time.Duration;

import org.springframework.http.ResponseCookie;

import jakarta.servlet.http.HttpServletResponse;

public class CookieUtil {

	// AccessToken 쿠키 설정
	public static void setAccessTokenCookie(String token, HttpServletResponse response, boolean isSecure,
		boolean isCrossDomain, int maxAge) {
		String sameSite = isCrossDomain ? "None" : "Lax";

		ResponseCookie cookie = ResponseCookie.from("accessToken", token)
			.httpOnly(true)
			.secure(isSecure)
			.path("/")
			.sameSite(sameSite)
			.maxAge(Duration.ofSeconds(maxAge))
			.build();

		response.addHeader("Set-Cookie", cookie.toString());
	}

	// RefreshToken 쿠키 설정
	public static void setRefreshTokenCookie(String token, HttpServletResponse response, boolean isSecure,
		boolean isCrossDomain, int maxAge) {
		String sameSite = isCrossDomain ? "None" : "Lax";

		ResponseCookie cookie = ResponseCookie.from("refreshToken", token)
			.httpOnly(true)
			.secure(isSecure)
			.path("/")
			.sameSite(sameSite)
			.maxAge(Duration.ofSeconds(maxAge))
			.build();

		response.addHeader("Set-Cookie", cookie.toString());
	}

	// AccessToken 쿠키 삭제
	public static void deleteAccessTokenCookie(HttpServletResponse response, boolean isSecure, boolean isCrossDomain) {
		String sameSite = isCrossDomain ? "None" : "Lax";

		ResponseCookie deleteCookie = ResponseCookie.from("accessToken", "")
			.httpOnly(true)
			.secure(isSecure)
			.path("/")
			.sameSite(sameSite)
			.maxAge(0) // 즉시 만료
			.build();

		response.addHeader("Set-Cookie", deleteCookie.toString());
	}

	// RefreshToken 쿠키 삭제
	public static void deleteRefreshTokenCookie(HttpServletResponse response, boolean isSecure, boolean isCrossDomain) {
		String sameSite = isCrossDomain ? "None" : "Lax";

		ResponseCookie deleteCookie = ResponseCookie.from("refreshToken", "")
			.httpOnly(true)
			.secure(isSecure)
			.path("/")
			.sameSite(sameSite)
			.maxAge(0) // 즉시 만료
			.build();

		response.addHeader("Set-Cookie", deleteCookie.toString());
	}
}
