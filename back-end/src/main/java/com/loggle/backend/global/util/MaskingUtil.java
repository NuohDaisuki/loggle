package com.loggle.backend.global.util;

import lombok.NoArgsConstructor;

@NoArgsConstructor
public class MaskingUtil {
	public static String maskTokenTail4(String token) {
		if (token == null)
			return null;
		int len = token.length();
		if (len == 0)
			return "";

		int visible = Math.min(4, len);
		int maskedLen = len - visible;

		StringBuilder sb = new StringBuilder(len);
		for (int i = 0; i < maskedLen; i++)
			sb.append('*');
		sb.append(token, len - visible, len);
		return sb.toString();
	}
}
