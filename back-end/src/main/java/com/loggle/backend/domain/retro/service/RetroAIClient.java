package com.loggle.backend.domain.retro.service;

import java.util.List;

import org.springframework.stereotype.Component;

import com.loggle.backend.domain.devlog.entity.Devlog;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
public class RetroAIClient {

	public String generateRetro(List<Devlog> devlogs, String template) {
		// TODO: 실제 AI API 호출 로직 구현
		// 예: FastAPI 호출, OpenAI API 호출 등

		log.info("AI 회고 생성 요청 - 템플릿: {}, 개발일지 수: {}", template, devlogs.size());

		// 임시 더미 응답
		switch (template.toUpperCase()) {
			case "KPT":
				return "KEEP: 좋았던 점들\nPROBLEM: 문제점들\nTRY: 시도해볼 점들";
			case "TIL":
				return "TODAY: 오늘 한 일\nINSIGHT: 깨달은 점\nLEARNED: 배운 내용";
			case "CSS":
				return "CONTINUE: 계속할 것\nSTOP: 중단할 것\nSTART: 시작할 것";
			default:
				return "AI가 생성한 자유 형식의 회고 내용입니다.";
		}
	}
}