package com.loggle.backend.domain.devlog.service;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.commit.entity.Commit;
import com.loggle.backend.domain.devlog.dto.DevlogAIPreviewRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIPreviewResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIQuestionRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIQuestionResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogResponseDto;
import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.entity.DevlogTag;
import com.loggle.backend.domain.devlog.entity.Tag;
import com.loggle.backend.domain.devlog.mapper.DevlogMapper;
import com.loggle.backend.domain.devlog.repository.DevlogRepository;
import com.loggle.backend.domain.devlog.repository.DevlogTagRepository;
import com.loggle.backend.domain.devlog.repository.TagRepository;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.devlogproject.repository.DevlogProjectRepository;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class DevlogService {

	private final EntityValidator validator;
	private final DevlogRepository devlogRepository;
	private final TagRepository tagRepository;
	private final DevlogTagRepository devlogTagRepository;
	private final DevlogProjectRepository devlogProjectRepository;

	public DevlogAIPreviewResponseDto generatePreview(Long userId, DevlogAIPreviewRequestDto dto) {
		DevlogProject project = validator.validateDevlogProject(dto.getDevlogProjectId());
		validator.validateDevlogProjectOwnership(project, validator.validateUser(userId));

		OffsetDateTime lastDevlogAt = project.getLastDevlogAt();
		OffsetDateTime lastCommitAt = project.getLastCommitAt();

		// (1) 로컬 커밋 조회
		List<Commit> localCommits = (lastDevlogAt == null) ?
			commitRepository.findAllByDevlogProject(project) :
			commitRepository.findAllByDevlogProjectAndCommitDateAfter(project, lastDevlogAt);

		List<CommitRequestDto> localDtos = localCommits.stream()
			.map(CommitMapper::toDto) // MapStruct 사용
			.toList();

		// (2) FastAPI 커밋 수집
		OffsetDateTime fetchStart = (lastCommitAt == null) ? OffsetDateTime.MIN : lastCommitAt;
		List<String> repos = project.getGitRepos().stream()
			.map(GitRepo::getUrl)
			.toList();
		List<CommitRequestDto> fetchedDtos = aiGenerationClient.fetchCommitsFromFastAPI(repos, fetchStart);

		// (3) 새로 수집된 커밋 DB 저장
		List<Commit> newCommits = fetchedDtos.stream()
			.map(dto_ -> Commit.create(project,
				dto_.getCommit(),
				dto_.getCommitDate(),
				dto_.getOldFile(),
				dto_.getNewFile(),
				dto_.getOldContents(),
				dto_.getNewContents(),
				dto_.getDiff(),
				dto_.getMessage(),
				dto_.getRepos(),
				dto_.getAdditions(),
				dto_.getDeletions(),
				dto_.getStatus(),
				dto_.getLang(),
				dto_.getLicense()
			)).toList();
		commitRepository.saveAll(newCommits);

		// (4) 합치기 → 요약 요청
		List<CommitRequestDto> allDtos = Stream.concat(localDtos.stream(), fetchedDtos.stream()).toList();
		DevlogAIPreviewResponseDto preview = aiGenerationClient.requestPreview(allDtos);

		// (5) 결과 리턴
		return preview;
	}

	public DevlogAIQuestionResponseDto generateQuestion(Long userId, DevlogAIQuestionRequestDto dto) {
		DevlogProject project = validator.validateDevlogProject(dto.getDevlogProjectId());
		validator.validateDevlogProjectOwnership(project, validator.validateUser(userId));

		// TODO: 커밋 기반 AI 질문 1개 생성
		return DevlogAIQuestionResponseDto.builder()
			.question("오늘 작업 중 성능 개선을 위해 어떤 조치를 취하셨나요?")
			.build();
	}

	public DevlogResponseDto createDevlog(Long userId, DevlogRequestDto dto) {
		User user = validator.validateUser(userId);
		DevlogProject project = validator.validateDevlogProject(dto.getDevlogProjectId());
		validator.validateDevlogProjectOwnership(project, user);

		// 개발일지 엔티티 생성 및 저장
		Devlog devlog = Devlog.create(dto.getTitle(), dto.getContent(), project, user);
		devlogRepository.save(devlog);

		// 태그 null 체크 후 태그 생성/연결 처리
		List<String> tagNames = dto.getTags() != null ? dto.getTags() : List.of(); // null 가능성
		List<Tag> tags = createAndLinkTags(devlog, tagNames);

		return DevlogMapper.toDto(devlog, tags);
	}

	// 태그 생성 및 연결 헬퍼 메서드
	private List<Tag> createAndLinkTags(Devlog devlog, List<String> tagNames) {
		List<Tag> tags = tagNames.stream()
			.map(name -> tagRepository.findByName(name)                // 1. tag 테이블에서 해당 이름 검색
				.orElseGet(() -> tagRepository.save(Tag.of(name))))        // 2. 없으면 새로 생성해서 저장
			.toList();

		// 3. devlog_tags 테이블에 연결 관계 저장
		tags.forEach(tag -> devlogTagRepository.save(DevlogTag.of(devlog, tag)));

		return tags;
	}

	@Transactional(readOnly = true)
	public List<DevlogResponseDto> getAllDevlogs(Long userId, Long projectId,
		LocalDate startDate, LocalDate endDate, String keyword, String sort) {
		User user = validator.validateUser(userId);
		if (projectId != null) {
			DevlogProject project = validator.validateDevlogProject(projectId);
			validator.validateDevlogProjectOwnership(project, user);
		}

		// var logs = devlogRepository.findByProjectWithFilter(project, startDate, endDate, keyword, sort);
		List<Devlog> logs = devlogRepository.findAllByUserId(userId);
		return logs.stream()
			.map(devlog -> {
				List<Tag> tags = devlogTagRepository.findByDevlog(devlog)
					.stream().map(DevlogTag::getTag).toList();
				return DevlogMapper.toDto(devlog, tags);
			}).toList();
	}

	@Transactional(readOnly = true)
	public DevlogResponseDto getDevlog(Long userId, Long devlogId) {
		var user = validator.validateUser(userId);
		var devlog = validator.validateDevlog(devlogId);
		validator.validateDevlogOwnership(devlog, user);

		List<Tag> tags = devlogTagRepository.findByDevlog(devlog)
			.stream().map(DevlogTag::getTag).toList();
		return DevlogMapper.toDto(devlog, tags);
	}

	public DevlogResponseDto updateDevlog(Long userId, Long devlogId, DevlogRequestDto dto) {
		var user = validator.validateUser(userId);
		var devlog = validator.validateDevlog(devlogId);
		validator.validateDevlogOwnership(devlog, user);

		// 개발일지 내용 업데이트
		devlog.update(dto.getTitle(), dto.getContent());

		// 태그 null 체크 후 태그 업데이트 처리 (기존 태그와 비교해서 (차집합) 다른 부분만 처리)
		List<String> newTagNames = dto.getTags() != null ? dto.getTags() : List.of();
		List<Tag> updatedTags = updateDevlogTags(devlog, newTagNames);

		return DevlogMapper.toDto(devlog, updatedTags);
	}

	private List<Tag> updateDevlogTags(Devlog devlog, List<String> newTagNames) {
		// 1단계: 현재 개발일지에 연결된 태그들 조회
		List<DevlogTag> currentDevlogTags = devlogTagRepository.findByDevlog(devlog);
		Set<String> currentTagNames = currentDevlogTags.stream()
			.map(dt -> dt.getTag().getName())  // DevlogTag → Tag → name 추출
			.collect(Collectors.toSet());

		// 2단계: 새로 요청된 태그들을 Set으로 변환 (중복 제거)
		Set<String> newTagNameSet = new HashSet<>(newTagNames);

		// 3단계: 삭제할 태그들 계산 (기존에 있었는데 새 요청에는 없는 것)
		// 예: 기존 ["Java", "Spring"] → 새요청 ["Java", "React"]
		// 삭제대상: ["Spring"]
		Set<String> tagsToRemove = new HashSet<>(currentTagNames);
		tagsToRemove.removeAll(newTagNameSet);  // 교집합 제거 = 차집합

		// 4단계: 추가할 태그들 계산 (새 요청에 있는데 기존에는 없던 것)
		// 예: 추가대상: ["React"]
		Set<String> tagsToAdd = new HashSet<>(newTagNameSet);
		tagsToAdd.removeAll(currentTagNames);

		// 5단계: 삭제할 DevlogTag들을 실제로 삭제
		if (!tagsToRemove.isEmpty()) {
			List<DevlogTag> devlogTagsToRemove = currentDevlogTags.stream()
				.filter(dt -> tagsToRemove.contains(dt.getTag().getName()))
				.toList();
			devlogTagRepository.deleteAll(devlogTagsToRemove);  // devlog_tags 테이블에서만 삭제
		}

		// 6단계: 추가할 태그들 생성 및 연결
		createAndLinkTags(devlog, new ArrayList<>(tagsToAdd));

		// 7단계: 최종 태그 목록 반환 (DB에서 최신 태그 목록 조회)
		return devlogTagRepository.findByDevlog(devlog)
			.stream()
			.map(DevlogTag::getTag)
			.toList();
	}

	public void deleteDevlog(Long userId, Long devlogId) {
		var user = validator.validateUser(userId);
		var devlog = validator.validateDevlog(devlogId);
		validator.validateDevlogOwnership(devlog, user);

		devlogTagRepository.deleteAll(devlogTagRepository.findByDevlog(devlog));
		devlogRepository.delete(devlog);
	}

}
