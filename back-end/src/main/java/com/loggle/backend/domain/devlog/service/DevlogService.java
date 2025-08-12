package com.loggle.backend.domain.devlog.service;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;

import com.loggle.backend.domain.commit.dto.CommitFetchRequestDto;
import com.loggle.backend.domain.commit.dto.CommitFetchResponseDto;
import com.loggle.backend.domain.commit.dto.ReportRequestDto;
import com.loggle.backend.domain.commit.dto.ReportResponseDto;
import com.loggle.backend.domain.commit.entity.Commit;
import com.loggle.backend.domain.commit.mapper.CommitMapper;
import com.loggle.backend.domain.commit.repository.CommitRepository;
import com.loggle.backend.domain.devlog.dto.CommitListForSelectionResponseDto;
import com.loggle.backend.domain.devlog.dto.CommitSelectionDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIPreviewRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIPreviewResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIQuestionRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIQuestionResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogCreateRequestDto;
import com.loggle.backend.domain.devlog.dto.DevlogDetailResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogUpdateRequestDto;
import com.loggle.backend.domain.devlog.dto.QuestionDto;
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
import com.loggle.backend.domain.devlogproject.repository.DevlogProjectRepository;
import com.loggle.backend.domain.devlogproject.repository.GitDevlogProjectRepository;
import com.loggle.backend.domain.favorite.repository.FavoriteRepository;
import com.loggle.backend.domain.git.entity.GitToken;
import com.loggle.backend.domain.stamp.entity.Stamp;
import com.loggle.backend.domain.stamp.repository.StampRepository;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class DevlogService {

	private final EntityValidator validator;
	private final DevlogRepository devlogRepository;
	private final TagRepository tagRepository;
	private final DevlogTagRepository devlogTagRepository;
	private final CommitRepository commitRepository;
	private final CommitMapper commitMapper;
	private final GitDevlogProjectRepository gitDevlogProjectRepository;
	private final DevlogProjectRepository devlogProjectRepository;
	private final AiGenerationClient aiGenerationClient;
	private final StampRepository stampRepository;
	private final FavoriteRepository favoriteRepository;
	private final ExecutorService executorService = Executors.newFixedThreadPool(5);

	// ============= 커밋 조회 : db에 있는것만 들고옵니다 =============
	// 개발일지 생성용 커밋 목록 조회 (중복 제거)
	@Transactional(readOnly = true)
	public CommitListForSelectionResponseDto getCommitsForSelection(Long userId, Long devlogProjectId) {
		// 프로젝트 및 사용자 검증
		DevlogProject project = validator.validateDevlogProject(devlogProjectId);
		validator.validateDevlogProjectOwnership(project, validator.validateUser(userId));

		// lastDevlogAt 이후의 커밋들 조회
		OffsetDateTime lastDevlogAt = project.getLastDevlogAt();
		OffsetDateTime since = lastDevlogAt != null ? lastDevlogAt : OffsetDateTime.now().minusDays(2);

		List<Commit> commits = commitRepository.findAllByDevlogProjectAndCommitDateAfter(project, since);

		if (commits.isEmpty()) {
			return CommitListForSelectionResponseDto.builder()
				.totalCommitGroups(0)
				.commits(List.of())
				.build();
		}

		// commit, message, commitDate가 동일한 것들끼리 그룹화 (중복 제거)
		Map<String, List<Commit>> groupedCommits = commits.stream()
			.collect(Collectors.groupingBy(commit ->
				commit.getCommit() + "|" + commit.getMessage() + "|" + commit.getCommitDate().toString()
			));

		// 각 그룹에서 대표 커밋을 선택하고 CommitSelectionDto로 변환
		List<CommitSelectionDto> commitSelections = groupedCommits.values().stream()
			.map(DevlogMapper::toCommitSelectionDto)
			.sorted((a, b) -> b.getCommitDate().compareTo(a.getCommitDate())) // 최신순 정렬
			.toList();

		return CommitListForSelectionResponseDto.builder()
			.totalCommitGroups(commitSelections.size())
			.commits(commitSelections)
			.build();
	}

	// ============= 커밋 fetch와 report llm 요청 ============
	// AI 프리뷰 생성 (통합 API) - 선택된 커밋 또는 전체 커밋 사용
	public DevlogAIPreviewResponseDto generatePreview(Long userId, DevlogAIPreviewRequestDto dto) {
		// 프로젝트 및 사용자 검증
		DevlogProject project = validator.validateDevlogProject(dto.getDevlogProjectId());
		validator.validateDevlogProjectOwnership(project, validator.validateUser(userId));

		try {
			List<Commit> commits;

			// selectedCommitHashes가 있으면 선택된 커밋 사용, 없으면 기존 방식
			if (dto.getSelectedCommitHashes() != null && !dto.getSelectedCommitHashes().isEmpty()) {
				// 선택된 커밋 사용 (이미 이것들은 db에 있다)
				commits = commitRepository.findAllByDevlogProjectAndCommitIn(
					project, dto.getSelectedCommitHashes()
				);

				if (commits.isEmpty()) {
					throw new IllegalArgumentException("선택된 커밋을 찾을 수 없습니다.");
				}

			} else {
				// 기존 방식: 자동 커밋 수집
				commits = collectAndMergeAllCommits(project);
			}

			// ReportRequestDto로 변환
			List<ReportRequestDto> commitDtos = commits.stream()
				.map(commitMapper::toRequestDto)
				.toList();

			// AI 프리뷰 요청 (토큰 제한 에러는 여기서 처리)
			ReportResponseDto aiResponse;
			try {
				aiResponse = aiGenerationClient.requestPreview(commitDtos);
			} catch (Exception e) {
				// 토큰 제한 에러인 경우 사용자에게 더 적은 커밋 선택 요청
				if (e.getMessage().contains("token") || e.getMessage().contains("large") || e.getMessage()
					.contains("too")) {
					throw new RuntimeException("커밋 데이터가 너무 많습니다. 커밋 선택 기능을 사용해주세요.");
				}
				throw e;
			}

			// lastDevlogAt 업데이트 (커밋 중 가장 최신 시간으로)
			OffsetDateTime latestCommitTime = commits.stream()
				.map(Commit::getCommitDate)
				.max(OffsetDateTime::compareTo)
				.orElse(OffsetDateTime.now());

			project.updateLastDevlogAt(latestCommitTime);
			devlogProjectRepository.save(project);

			// 매퍼를 통해 응답 생성
			return DevlogMapper.toPreviewDto(aiResponse);
		} catch (Exception e) {
			log.error("AI 프리뷰 생성 중 오류: {}", e.getMessage(), e);
			throw new RuntimeException("AI 프리뷰 생성에 실패했습니다: " + e.getMessage());
		}
	}

	// 전체 커밋 수집 및 병합 (로컬 + 외부) - 기존 방식 그대로 사용
	private List<Commit> collectAndMergeAllCommits(DevlogProject project) {
		// 1. 기준 시간 계산: 2일 전 또는 최근 사용 기록 중 더 최신 시간
		OffsetDateTime[] timeRange = calculateTimeRange(project);
		OffsetDateTime localSince = timeRange[0];
		OffsetDateTime fetchSince = timeRange[1];

		// 2. 로컬 커밋 조회 (DB): 마지막 개발일지 시간이 없으면 (완전 초반) 다 들고오기, 있으면 그 이후 들고오기
		// 로컬 커밋 조회는 lastDevlogAt 기준
		List<Commit> localCommits = commitRepository.findAllByDevlogProjectAndCommitDateAfter(project, localSince);

		// 3. 외부 커밋 수집 (트랜잭션 1)
		List<CommitFetchResponseDto> fetchedCommits = fetchAndSaveCommitsTransaction(project, fetchSince);

		// 4. AI 요청용 데이터 준비
		List<Commit> allCommits = new ArrayList<>(localCommits);
		List<Commit> newCommits = fetchedCommits.stream()
			.map(fetchDto -> commitMapper.toEntity(fetchDto, project))
			.toList();
		allCommits.addAll(newCommits);

		if (allCommits.isEmpty()) {
			throw new RuntimeException("기간 내 사용될 커밋이 없어서 개발일지 초안 생성에 실패했습니다");
		}

		return allCommits;
	}

	// 커밋 시간 범위 계산
	private OffsetDateTime[] calculateTimeRange(DevlogProject project) {
		OffsetDateTime lastDevlogAt = project.getLastDevlogAt();
		OffsetDateTime lastCommitAt = project.getLastCommitAt();
		OffsetDateTime twoDaysAgo = OffsetDateTime.now().minusDays(2);

		// 로컬 커밋 기준: 마지막 개발일지 작성 시각
		OffsetDateTime localSince = (lastDevlogAt == null) ? twoDaysAgo :
			(lastDevlogAt.isAfter(twoDaysAgo) ? lastDevlogAt : twoDaysAgo);
		// FastAPI 커밋 기준: 마지막 커밋 수집 시각
		OffsetDateTime fetchSince = (lastCommitAt == null) ? twoDaysAgo :
			(lastCommitAt.isAfter(twoDaysAgo) ? lastCommitAt : twoDaysAgo);

		return new OffsetDateTime[] {localSince, fetchSince};
	}

	// fetchAPI로 커밋 수집 및 저장 트랜잭션
	@Transactional(propagation = Propagation.REQUIRES_NEW)
	public List<CommitFetchResponseDto> fetchAndSaveCommitsTransaction(DevlogProject project,
		OffsetDateTime fetchSince) {
		try {
			// 레포지토리와 토큰 매칭
			List<RepoTokenPair> repoTokenPairs = matchRepositoriesWithTokens(project);

			// 비동기로 커밋 수집
			List<CommitFetchResponseDto> allFetchedCommits = fetchCommitsAsync(repoTokenPairs, fetchSince);

			// 커밋이 있을 경우에만 DB 저장 및 lastCommitAt 업데이트
			if (!allFetchedCommits.isEmpty()) {
				saveCommitsAndUpdateLastCommitTime(project, allFetchedCommits);
			}

			return allFetchedCommits;
		} catch (Exception e) {
			log.error("커밋 수집 중 오류 발생: {}", e.getMessage(), e);
			throw new RuntimeException("커밋 수집에 실패했습니다: " + e.getMessage());
		}
	}

	// 레포지토리와 토큰 매칭
	private List<RepoTokenPair> matchRepositoriesWithTokens(DevlogProject project) {
		List<RepoInfoDto> repositories = project.getRepositories();
		List<GitToken> tokens = gitDevlogProjectRepository
			.findByDevlogProject_DevlogProjectId(project.getDevlogProjectId())
			.stream()
			.map(GitDevlogProject::getGitToken)
			.toList();

		List<RepoTokenPair> pairs = new ArrayList<>();

		for (RepoInfoDto repo : repositories) {
			Optional<GitToken> matchedToken = tokens.stream()
				.filter(token -> token.getType() == repo.getType())
				.findFirst();

			if (matchedToken.isEmpty()) {
				throw new IllegalArgumentException("레포지토리 [" + repo.getUrl() + "] 와 매칭되는 Git 토큰이 없습니다.");
			}

			pairs.add(new RepoTokenPair(repo, matchedToken.get()));
		}

		return pairs;
	}

	// 각 레포와 깃 매칭 페어별로, 비동기적으로 커밋 들고오기
	private List<CommitFetchResponseDto> fetchCommitsAsync(List<RepoTokenPair> repoTokenPairs,
		OffsetDateTime fetchSince) {
		List<CompletableFuture<List<CommitFetchResponseDto>>> futures = repoTokenPairs.stream()
			.map(pair -> CompletableFuture.supplyAsync(() ->
				fetchCommitsFromSingleRepo(pair, fetchSince), executorService))
			.toList();

		// 모든 비동기 작업 완료 대기
		List<CommitFetchResponseDto> allCommits = new ArrayList<>();
		for (CompletableFuture<List<CommitFetchResponseDto>> future : futures) {
			try {
				allCommits.addAll(future.get());
			} catch (Exception e) {
				log.error("비동기 커밋 수집 중 오류: {}", e.getMessage(), e);
				// 개별 레포 실패는 전체 프로세스를 중단시키지 않음
			}
		}

		return allCommits;
	}

	// 각각 커밋 수집
	private List<CommitFetchResponseDto> fetchCommitsFromSingleRepo(RepoTokenPair pair, OffsetDateTime fetchSince) {
		try {
			CommitFetchRequestDto fetchRequest = CommitFetchRequestDto.builder()
				.type(pair.getRepo().getType().name())
				.repositoryUrl(pair.getRepo().getUrl())
				.accessToken(pair.getToken().getAccessToken())
				.startDate(fetchSince)
				.build();

			return aiGenerationClient.fetchCommitsFromFastAPI(fetchRequest);
		} catch (HttpClientErrorException.UnprocessableEntity e) {
			// 422 에러: 커밋이 없는 정상적인 상황
			log.info("레포지토리 [{}]에서 해당 기간 내 커밋이 없습니다", pair.getRepo().getUrl());
			return new ArrayList<>();

		} catch (Exception e) {
			// 그 외 모든 에러: 실제 오류 상황
			log.error("레포지토리 [{}] 커밋 수집 실패: {}", pair.getRepo().getUrl(), e.getMessage());
			throw new RuntimeException("레포지토리 [" + pair.getRepo().getUrl() + "] 커밋 수집에 실패했습니다: " + e.getMessage(), e);
		}
	}

	// fetch 커밋 저장 및 lastCommitAt 업데이트
	private void saveCommitsAndUpdateLastCommitTime(DevlogProject project,
		List<CommitFetchResponseDto> fetchedCommits) {
		// 새로 수집된 커밋 DB 저장
		List<Commit> newCommits = fetchedCommits.stream()
			.map(fetchDto -> commitMapper.toEntity(fetchDto, project))
			.toList();

		commitRepository.saveAll(newCommits);

		// lastCommitAt 업데이트
		OffsetDateTime latestCommitTime = fetchedCommits.stream()
			.map(CommitFetchResponseDto::getCommitDate)
			.max(OffsetDateTime::compareTo) // 가장 늦은(최신)시간
			.orElse(OffsetDateTime.now()); // 만약 커밋이 하나도 없다면 현재 시간을 사용
		// 커밋이 없으면 ,, 커밋이 없어도 "이 시점까지는 확인했다" 의미

		project.updateLastCommitAt(latestCommitTime);
		devlogProjectRepository.save(project);
	}

	/**
	 * 레포지토리-토큰 매칭을 위한 내부 클래스
	 */
	@Getter
	private static class RepoTokenPair {
		private final RepoInfoDto repo;
		private final GitToken token;

		public RepoTokenPair(RepoInfoDto repo, GitToken token) {
			this.repo = repo;
			this.token = token;
		}
	}

	// ============= 질문 하나 생성 ============
	@Transactional
	public DevlogAIQuestionResponseDto generateQuestion(Long userId, DevlogAIQuestionRequestDto dto) {
		// 프로젝트 및 사용자 검증
		DevlogProject project = validator.validateDevlogProject(dto.getDevlogProjectId());
		validator.validateDevlogProjectOwnership(project, validator.validateUser(userId));

		try {
			List<Commit> commits;

			// selectedCommitHashes가 있으면 선택된 커밋 사용, 없으면 기존 방식
			if (dto.getSelectedCommitHashes() != null && !dto.getSelectedCommitHashes().isEmpty()) {
				// 선택된 커밋 사용
				commits = commitRepository.findAllByDevlogProjectAndCommitIn(
					project, dto.getSelectedCommitHashes()
				);

				if (commits.isEmpty()) {
					throw new IllegalArgumentException("선택된 커밋을 DB에서 찾을 수 없습니다.");
				}
			} else {
				// 기존 방식: lastDevlogAt 이후 모든 커밋 사용
				// 기준 시간 계산 (generatePreview와 동일한 로직)
				OffsetDateTime[] timeRange = calculateTimeRange(project);
				OffsetDateTime localSince = timeRange[0];

				commits = commitRepository.findAllByDevlogProjectAndCommitDateAfter(project, localSince);

				if (commits.isEmpty()) {
					throw new IllegalArgumentException("분석할 커밋 데이터가 없습니다. 개발일지 프리뷰를 먼저 생성해주세요.");
				}
			}

			// 커밋을 ReportRequestDto로 변환
			List<ReportRequestDto> commitDtos = commits.stream()
				.map(commitMapper::toRequestDto)
				.toList();

			// AI 질문 생성 요청
			QuestionDto questionDto = aiGenerationClient.requestQuestion(commitDtos);

			return new DevlogAIQuestionResponseDto(questionDto.getQuestion());

		} catch (Exception e) {
			log.error("AI 질문 생성 중 오류: {}", e.getMessage(), e);
			throw new RuntimeException("AI 질문 생성에 실패했습니다: " + e.getMessage(), e);
		}
	}

	// ============= 개발일지 저장부터 그 외 CRUD============
	@Transactional
	public DevlogResponseDto createDevlog(Long userId, DevlogCreateRequestDto dto) {
		User user = validator.validateUser(userId);
		DevlogProject project = validator.validateDevlogProject(dto.getDevlogProjectId());
		validator.validateDevlogProjectOwnership(project, user);

		// 개발일지 엔티티 생성 및 저장
		Devlog devlog = Devlog.create(dto.getTitle(), dto.getContent(), project, user);
		devlogRepository.save(devlog);

		// 태그 null 체크 후 태그 생성/연결 처리
		List<String> tagNames = dto.getTags() != null ? dto.getTags() : List.of(); // null 가능성
		List<Tag> tags = createAndLinkTags(devlog, tagNames);

		// lastDevlogAt 업데이트
		project.updateLastDevlogAt(OffsetDateTime.now());
		devlogProjectRepository.save(project);

		// 개발일지 작성 시 달력에 도장(잔디) 자동 추가
		try {
			Stamp stamp = Stamp.create(user, devlog);
			stampRepository.save(stamp);
			log.info("사용자 [{}]의 달력에 도장이 추가되었습니다. 개발일지: [{}]", user.getNickname(), devlog.getTitle());
		} catch (Exception e) {
			log.warn("도장 생성 실패: {}", e.getMessage());
			// 도장 실패가 개발일지 생성을 방해하지 않도록 예외를 삼킴
		}

		boolean isFavorite = favoriteRepository.existsByUserAndDevlog(user, devlog);

		return DevlogMapper.toDto(devlog, tags, isFavorite);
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
	public List<DevlogResponseDto> getAllDevlogs(Long userId, Long projectId, String keyword, String sort) {
		User user = validator.validateUser(userId);
		if (projectId != null) {
			DevlogProject project = validator.validateDevlogProject(projectId);
			validator.validateDevlogProjectOwnership(project, user);
		}

		// var logs = devlogRepository.findByProjectWithFilter(project, startDate, endDate, keyword, sort);
		List<Devlog> logs = devlogRepository.findAllByUserUserId(userId);
		return logs.stream()
			.map(devlog -> {
				List<Tag> tags = devlogTagRepository.findByDevlog(devlog)
					.stream().map(DevlogTag::getTag).toList();

				boolean isFavorite = favoriteRepository.existsByUserAndDevlog(user, devlog);

				return DevlogMapper.toDto(devlog, tags, isFavorite);
			}).toList();
	}

	@Transactional(readOnly = true)
	public DevlogDetailResponseDto getDevlog(Long userId, Long devlogId) {
		var user = validator.validateUser(userId);
		var devlog = validator.validateDevlog(devlogId);
		validator.validateDevlogOwnership(devlog, user);

		List<Tag> tags = devlogTagRepository.findByDevlog(devlog)
			.stream().map(DevlogTag::getTag).toList();

		boolean isFavorite = favoriteRepository.existsByUserAndDevlog(user, devlog);

		return DevlogMapper.toDetailDto(devlog, tags, isFavorite);
	}

	@Transactional
	public DevlogResponseDto updateDevlog(Long userId, Long devlogId, DevlogUpdateRequestDto dto) {
		var user = validator.validateUser(userId);
		var devlog = validator.validateDevlog(devlogId);
		validator.validateDevlogOwnership(devlog, user);

		// 개발일지 내용 업데이트
		devlog.update(dto.getTitle(), dto.getContent());

		// 태그 null 체크 후 태그 업데이트 처리 (기존 태그와 비교해서 (차집합) 다른 부분만 처리)
		List<String> newTagNames = dto.getTags() != null ? dto.getTags() : List.of();
		List<Tag> updatedTags = updateDevlogTags(devlog, newTagNames);

		return DevlogMapper.toDto(devlog, updatedTags, false); // update에는 id만 넘겨주므로 그냥 default false를 넣음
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

	@Transactional
	public void deleteDevlog(Long userId, Long devlogId) {
		var user = validator.validateUser(userId);
		var devlog = validator.validateDevlog(devlogId);
		validator.validateDevlogOwnership(devlog, user);

		// 즐겨찾기 삭제
		favoriteRepository.deleteByDevlog(devlog);

		// 스템프 삭제
		stampRepository.deleteByDevlog(devlog);

		// 태그 연결 데이터 삭제
		devlogTagRepository.deleteByDevlog(devlog);

		devlogRepository.delete(devlog);

		// 개발일지 삭제 후 lastDevlogAt 재계산 추가
		updateLastDevlogAtAfterDeletion(devlog.getDevlogProject());
	}

	private void updateLastDevlogAtAfterDeletion(DevlogProject project) {
		LocalDateTime latestDevlogTime = devlogRepository
			.findTopByDevlogProjectOrderByCreatedAtDesc(project)
			.map(Devlog::getCreatedAt)
			.orElse(null); // 개발일지가 모두 삭제되면 null

		// LocalDateTime을 OffsetDateTime으로 변환
		OffsetDateTime offsetDateTime = latestDevlogTime != null
			? latestDevlogTime.atOffset(ZoneOffset.UTC)
			: null;

		project.updateLastDevlogAt(offsetDateTime);
		devlogProjectRepository.save(project);
	}

}
