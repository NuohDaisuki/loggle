package com.loggle.backend.domain.devlog.mapper;

import java.util.List;

import com.loggle.backend.domain.commit.dto.ReportResponseDto;
import com.loggle.backend.domain.commit.entity.Commit;
import com.loggle.backend.domain.devlog.dto.CommitSelectionDto;
import com.loggle.backend.domain.devlog.dto.DevlogAIPreviewResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogDetailResponseDto;
import com.loggle.backend.domain.devlog.dto.DevlogResponseDto;
import com.loggle.backend.domain.devlog.dto.QuestionDto;
import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.entity.Tag;

public class DevlogMapper {

	public static DevlogResponseDto toDto(Devlog devlog, List<Tag> tags, boolean isFavorite) {
		return DevlogResponseDto.builder()
			.devlogId(devlog.getDevlogId())
			.devlogProjectId(devlog.getDevlogProject().getDevlogProjectId())
			.title(devlog.getTitle())
			.tags(tags.stream().map(Tag::getName).toList())
			// .tags(tags.stream().map(tag -> new TagDto(tag.getTagId(), tag.getName())).toList())
			.isFavorite(isFavorite)
			.createdAt(devlog.getCreatedAt())
			.build();
	}

	public static DevlogDetailResponseDto toDetailDto(Devlog devlog, List<Tag> tags, boolean isFavorite) {
		return DevlogDetailResponseDto.builder()
			.devlogId(devlog.getDevlogId())
			.devlogProjectId(devlog.getDevlogProject().getDevlogProjectId())
			.devlogProjectTitle(devlog.getDevlogProject().getTitle())
			.title(devlog.getTitle())
			.content(devlog.getContent())
			.tags(tags.stream().map(Tag::getName).toList())
			// .tags(tags.stream().map(tag -> new TagDto(tag.getTagId(), tag.getName())).toList())
			.isFavorite(isFavorite)
			.createdAt(devlog.getCreatedAt())
			.updatedAt(devlog.getUpdatedAt())
			.build();
	}

	public static DevlogAIPreviewResponseDto toPreviewDto(ReportResponseDto report) {
		List<String> questions = report.getQuestions().stream()
			.map(QuestionDto::getQuestion)
			.toList();

		return DevlogAIPreviewResponseDto.builder()
			.summary(report.getSummary())
			.questions(questions)
			.tags(report.getTags())
			.build();
	}

	// 커밋 그룹을 CommitSelectionDto로 변환
	public static CommitSelectionDto toCommitSelectionDto(List<Commit> commitGroup) {
		if (commitGroup == null || commitGroup.isEmpty()) {
			throw new IllegalArgumentException("커밋 그룹이 비어있습니다.");
		}

		// 그룹의 첫 번째 커밋을 기준으로 정보 추출
		Commit representative = commitGroup.get(0);

		return CommitSelectionDto.builder()
			.commitHash(representative.getCommit())
			.message(representative.getMessage())
			.commitDate(representative.getCommitDate())
			.repositoryName(representative.getRepos()) // 또는 getRepositoryName()
			.changedFilesCount(commitGroup.size()) // 그룹 내 파일 수
			.build();
	}
}
