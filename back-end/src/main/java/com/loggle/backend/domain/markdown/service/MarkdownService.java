package com.loggle.backend.domain.markdown.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.entity.DevlogTag;
import com.loggle.backend.domain.devlog.entity.Tag;
import com.loggle.backend.domain.devlog.repository.DevlogRepository;
import com.loggle.backend.domain.devlog.repository.DevlogTagRepository;
import com.loggle.backend.domain.devlog.repository.TagRepository;
import com.loggle.backend.domain.markdown.dto.MarkdownRequestDto;
import com.loggle.backend.domain.markdown.dto.MarkdownResponseDto;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MarkdownService {

	private final DevlogRepository devlogRepository;
	private final DevlogTagRepository devlogTagRepository;
	private final TagRepository tagRepository;
	private final RestTemplate restTemplate;
	private final EntityValidator validator;

	@Value("${ai.api.markdown-url}")
	private String markdownUrl;

	public MarkdownResponseDto generateMarkdown(MarkdownRequestDto request, Long userId) {
		// 1. 사용자 소유 devlog 검증 및 데이터 준비
		User user = validator.validateUser(userId);
		List<Devlog> devlogs = devlogRepository.findByDevlogIdInAndUser(request.getDevlogIds(), user);

		if (devlogs.size() != request.getDevlogIds().size()) {
			throw new IllegalArgumentException("요청한 개발일지 중 일부가 존재하지 않거나 권한이 없습니다.");
		}

		// 2. FastAPI 요청용 JSON 생성
		List<Map<String, Object>> devlogEntries = devlogs.stream()
			.map(devlog -> {
				// devlogTag에서 tagId들 뽑기
				List<DevlogTag> devlogTags = devlogTagRepository.findByDevlog(devlog);
				List<Long> tagIds = devlogTags.stream()
					.map(dt -> dt.getTag().getTagId())
					.toList();

				// tagId로 Tag 가져오기
				List<Tag> tags = tagRepository.findAllById(tagIds);
				// 태그를 Map 형태로 변환 (FastAPI의 Tag 모델에 맞춤)
				List<Map<String, Object>> tagMaps = tags.stream()
					.map(tag -> {
						Map<String, Object> tagMap = new HashMap<>();
						tagMap.put("id", tag.getTagId());
						tagMap.put("name", tag.getName());
						return tagMap;
					})
					.toList();

				// devlog entry 생성
				Map<String, Object> devlogEntry = new HashMap<>();
				devlogEntry.put("title", devlog.getTitle() != null ? devlog.getTitle() : "");
				devlogEntry.put("tags", tagMaps);
				devlogEntry.put("content", devlog.getContent() != null ? devlog.getContent() : "");
				return devlogEntry;
			})
			.toList();

		Map<String, Object> requestBody = Map.of(
			"devlogs", devlogEntries,
			"prompt", request.getPrompt() == null ? "" : request.getPrompt()
		);

		// 3. FastAPI 호출
		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);

		HttpEntity<?> httpEntity = new HttpEntity<>(requestBody, headers);

		ResponseEntity<MarkdownResponseDto> response = restTemplate.postForEntity(markdownUrl, httpEntity,
			MarkdownResponseDto.class);

		if (response.getBody() == null) {
			throw new RuntimeException("FastAPI에서 응답을 받지 못했습니다.");
		}

		// 4. 응답 처리
		MarkdownResponseDto responseDto = response.getBody();
		String markdown = responseDto.getBlogMarkdown();

		if (markdown == null || markdown.trim().isEmpty()) {
			throw new RuntimeException("FastAPI에서 마크다운 생성에 실패했습니다.");
		}
		return responseDto;
	}
}
