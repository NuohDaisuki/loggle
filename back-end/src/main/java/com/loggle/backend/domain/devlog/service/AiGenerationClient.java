package com.loggle.backend.domain.devlog.service;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.loggle.backend.domain.commit.dto.CommitFetchRequestDto;
import com.loggle.backend.domain.commit.dto.CommitFetchResponseDto;
import com.loggle.backend.domain.commit.dto.ReportRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIPreviewResponseDto;
import com.loggle.backend.domain.devlog.dto.QuestionDto;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AiGenerationClient {

	private final RestTemplate restTemplate;

	@Value("${ai.api.commit-fetch-url}")
	private String commitFetchUrl;

	@Value("${ai.api.report-url}")
	private String previewUrl;

	@Value("${ai.api.question-url}")
	private String questionUrl;

	public List<CommitFetchResponseDto> fetchCommitsFromFastAPI(CommitFetchRequestDto commitFetchRequestDto) {
		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);

		HttpEntity<CommitFetchRequestDto> request = new HttpEntity<>(commitFetchRequestDto, headers);

		ResponseEntity<CommitFetchResponseDto[]> response = restTemplate.exchange(
			commitFetchUrl,
			HttpMethod.POST,
			request,
			CommitFetchResponseDto[].class
		);
		return Arrays.asList(response.getBody());
	}

	public DevlogAIPreviewResponseDto requestPreview(List<ReportRequestDto> commits) {
		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);

		// commits_data로 감싸기
		Map<String, Object> requestBody = Map.of("commits_data", commits);
		HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

		ResponseEntity<DevlogAIPreviewResponseDto> response = restTemplate.exchange(
			previewUrl,
			HttpMethod.POST,
			request,
			DevlogAIPreviewResponseDto.class
		);
		return response.getBody();
	}

	public QuestionDto requestQuestion(List<ReportRequestDto> commits) {
		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);

		// FastAPI 스웨거 형식에 맞는 요청 객체
		Map<String, List<ReportRequestDto>> requestBody = Map.of("commits_data", commits);
		HttpEntity<Map<String, List<ReportRequestDto>>> request = new HttpEntity<>(requestBody, headers);

		ResponseEntity<QuestionDto> response = restTemplate.exchange(
			questionUrl,
			HttpMethod.POST,
			request,
			QuestionDto.class
		);
		return response.getBody();
	}
}