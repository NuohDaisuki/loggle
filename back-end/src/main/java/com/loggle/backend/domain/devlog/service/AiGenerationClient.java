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
import com.loggle.backend.domain.commit.dto.CommitRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIPreviewResponseDto;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AiGenerationClient {

	private final RestTemplate restTemplate;

	@Value("${ai.api.commit-fetch-url}")
	private String commitFetchUrl;

	@Value("${ai.api.report-url}")
	private String previewUrl;

	public List<CommitFetchResponseDto> fetchCommitsFromFastAPI(CommitFetchRequestDto commitFetchRequestDto) {
		Map<String, Object> body = Map.of(

		);

		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);

		HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

		ResponseEntity<CommitFetchResponseDto[]> response = restTemplate.exchange(
			commitFetchUrl,
			HttpMethod.POST,
			request,
			CommitFetchResponseDto[].class
		);
		return Arrays.asList(response.getBody());
	}

	public DevlogAIPreviewResponseDto requestPreview(List<CommitRequestDto> commits) {
		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);

		HttpEntity<List<CommitFetchResponseDto>> request = new HttpEntity<>(commits, headers);

		ResponseEntity<DevlogAIPreviewResponseDto> response = restTemplate.exchange(
			previewUrl,
			HttpMethod.POST,
			request,
			DevlogAIPreviewResponseDto.class
		);
		return response.getBody();
	}
}