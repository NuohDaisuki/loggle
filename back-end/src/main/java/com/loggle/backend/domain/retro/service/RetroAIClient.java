package com.loggle.backend.domain.retro.service;

import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.repository.DevlogTagRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class RetroAIClient {
	private final RestTemplate restTemplate;
	private final DevlogTagRepository devlogTagRepository;

	@Value("${ai.fastapi.base-url}")
	private String fastApiBaseUrl;

	public Object generateRetro(List<Devlog> devlogs, String template) {
		try {
			// 1. 요청 데이터 구성
			Map<String, Object> requestBody = createRequestBody(devlogs, template);

			// 2. HTTP 헤더 설정
			HttpHeaders headers = new HttpHeaders();
			headers.setContentType(MediaType.APPLICATION_JSON);

			HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

			// 3. FastAPI 호출
			String url = fastApiBaseUrl + "/generate-retro";
			log.info("회고 생성 API 호출: {}, 템플릿: {}, 개발일지 수: {}", url, template, devlogs.size());

			ResponseEntity<Map> response = restTemplate.exchange(
				url,
				HttpMethod.POST,
				entity,
				Map.class
			);

			if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
				Map<String, Object> responseBody = response.getBody();
				Object content = responseBody.get("content");

				log.info("회고 생성 성공: 템플릿={}", template);
				return content;
			} else {
				throw new RuntimeException("AI 서버에서 올바른 응답을 받지 못했습니다.");
			}

		} catch (Exception e) {
			log.error("회고 생성 중 오류 발생: {}", e.getMessage(), e);
			throw new RuntimeException("회고 생성에 실패했습니다: " + e.getMessage(), e);
		}
	}

	private Map<String, Object> createRequestBody(List<Devlog> devlogs, String template) {
		// 1. 개발일지를 AI 요청 형식으로 변환
		List<Map<String, Object>> devlogList = devlogs.stream()
			.map(this::convertDevlogToMap)
			.collect(Collectors.toList());

		// 2. 요청 본문 구성
		Map<String, Object> requestBody = new HashMap<>();
		requestBody.put("devlogs", devlogList);
		requestBody.put("template", template);

		return requestBody;
	}

	private Map<String, Object> convertDevlogToMap(Devlog devlog) {
		Map<String, Object> devlogMap = new HashMap<>();

		// 기본 정보
		devlogMap.put("title", devlog.getTitle());
		devlogMap.put("content", devlog.getContent());
		devlogMap.put("createdAt", devlog.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));

		// 태그 정보 추가
		List<String> tags = devlogTagRepository.findByDevlog(devlog)
			.stream()
			.map(devlogTag -> devlogTag.getTag().getName())
			.collect(Collectors.toList());
		devlogMap.put("tags", tags);

		return devlogMap;
	}
}