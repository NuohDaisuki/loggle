package com.loggle.backend.domain.commit.mapper;

import org.mapstruct.Mapper;

import com.loggle.backend.domain.commit.dto.CommitFetchResponseDto;
import com.loggle.backend.domain.commit.dto.ReportRequestDto;
import com.loggle.backend.domain.commit.entity.Commit;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;

@Mapper(componentModel = "spring")
public interface CommitMapper {
	// FastAPI 커밋 수집 결과 → DB 저장용 엔티티 (DTO -> Entity)
	default Commit toEntity(CommitFetchResponseDto dto, DevlogProject project) {
		return Commit.builder()
			.devlogProject(project)
			.commit(dto.getCommit())
			.commitDate(dto.getCommitDate())
			.oldFile(dto.getOldFile())
			.newFile(dto.getNewFile())
			// .oldContents(dto.getOldContents())
			// .newContents(dto.getNewContents())
			.diff(dto.getDiff())
			.message(dto.getMessage())
			.repos(dto.getRepos())
			.additions(dto.getAdditions())
			.deletions(dto.getDeletions())
			.status(dto.getStatus())
			.lang(dto.getLang())
			.license(dto.getLicense())
			.build();
	}

	// 로컬 커밋(엔티티) → FastAPI 요약 요청 DTO
	ReportRequestDto toRequestDto(Commit commit);

	// FastAPI 커밋 수집 결과 → FastAPI 요약 요청 DTO
	ReportRequestDto toRequestDto(CommitFetchResponseDto dto);

}
