package com.loggle.backend.domain.devlog.service;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.commit.dto.CommitFetchRequestDto;
import com.loggle.backend.domain.commit.dto.CommitFetchResponseDto;
import com.loggle.backend.domain.commit.dto.CommitRequestDto;
import com.loggle.backend.domain.commit.entity.Commit;
import com.loggle.backend.domain.commit.mapper.CommitMapper;
import com.loggle.backend.domain.commit.repository.CommitRepository;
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
import com.loggle.backend.domain.devlogproject.dto.RepoInfoDto;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;
import com.loggle.backend.domain.devlogproject.entity.GitDevlogProject;
import com.loggle.backend.domain.devlogproject.repository.GitDevlogProjectRepository;
import com.loggle.backend.domain.git.entity.GitToken;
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
	private final CommitRepository commitRepository;
	private final CommitMapper commitMapper;
	private final GitDevlogProjectRepository gitDevlogProjectRepository;
	private final AiGenerationClient aiGenerationClient;

	public DevlogAIPreviewResponseDto generatePreview(Long userId, DevlogAIPreviewRequestDto dto) {
		// 프로젝트 및 사용자 검증
		DevlogProject project = validator.validateDevlogProject(dto.getDevlogProjectId());
		validator.validateDevlogProjectOwnership(project, validator.validateUser(userId));

		// 1. 기준 시간 계산: 2일 전 또는 최근 사용 기록 중 더 최신 시간
		OffsetDateTime lastDevlogAt = project.getLastDevlogAt(); // 마지막 일지 작성 시각
		OffsetDateTime lastCommitAt = project.getLastCommitAt(); // 마지막 커밋 수집 시각

		OffsetDateTime twoDaysAgo = OffsetDateTime.now().minusDays(2);
		// 로컬 커밋 기준: 마지막 개발일지 작성 시각
		OffsetDateTime localSince = (lastDevlogAt == null) ? twoDaysAgo :
			(lastDevlogAt.isAfter(twoDaysAgo) ? lastDevlogAt : twoDaysAgo);
		// FastAPI 커밋 기준: 마지막 커밋 수집 시각
		OffsetDateTime fetchSince = (lastCommitAt == null) ? twoDaysAgo :
			(lastCommitAt.isAfter(twoDaysAgo) ? lastCommitAt : twoDaysAgo);

		// 2. 로컬 커밋 조회 (DB): 마지막 개발일지 시간이 없으면 (완전 초반) 다 들고오기, 있으면 그 이후 들고오기
		// 로컬 커밋 조회는 lastDevlogAt 기준
		List<Commit> localCommits = commitRepository.findAllByDevlogProjectAndCommitDateAfter(project, localSince);

		// 3. 외부(FastAPI) 커밋 수집
		// git_project에서 레포지토리들과 맞는 깃 들고오기
		List<RepoInfoDto> repositories = project.getRepositories();
		List<GitToken> tokens = gitDevlogProjectRepository
			.findByDevlogProject_DevlogProjectId(project.getDevlogProjectId())
			.stream()
			.map(GitDevlogProject::getGitToken)
			.toList();

		// FastAPI 커밋 수집 : 마지막 커밋 시간 이후로 fatch 요청하기
		// FastAPI 커밋 수집 요청은 lastCommitAt 기준
		List<CommitFetchResponseDto> fetchedDtos = new ArrayList<>();

		for (RepoInfoDto repo : repositories) {
			Optional<GitToken> matchedToken = tokens.stream()
				.filter(token -> token.getType() == repo.getType())
				.findFirst();

			if (matchedToken.isEmpty()) {
				throw new IllegalArgumentException("레포지토리 [" + repo.getUrl() + "] 와 매칭되는 Git 토큰이 없습니다.");
			}

			CommitFetchRequestDto fetchRequest = CommitFetchRequestDto.builder()
				.type(repo.getType().name())
				.repositoryUrl(repo.getUrl())
				.accessToken(matchedToken.get().getAccessToken())
				.startDate(fetchSince)
				.build();

			List<CommitFetchResponseDto> result = aiGenerationClient.fetchCommitsFromFastAPI(fetchRequest);
			fetchedDtos.addAll(result);
		}

		// 4. 새로 수집된 커밋 DB 저장
		List<Commit> newCommits = fetchedDtos.stream()
			.map(fetchdto -> commitMapper.toEntity(fetchdto, project))
			.toList();

		commitRepository.saveAll(newCommits);

		// 5. 합치기 → 요약 요청
		List<CommitRequestDto> allDtos = Stream.concat(
			// 로컬 커밋: Commit → CommitRequestDto 변환
			localCommits.stream().map(commitMapper::toRequestDto),
			// 새 커밋: CommitFetchResponseDto → CommitRequestDto 변환
			fetchedDtos.stream().map(commitMapper::toRequestDto)
		).toList();

		DevlogAIPreviewResponseDto preview = aiGenerationClient.requestPreview(allDtos);

		// 6. 결과 리턴
		return preview;
		// return null;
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
