package com.loggle.backend.domain.commit.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.loggle.backend.domain.commit.dto.CommitRequestDto;
import com.loggle.backend.domain.commit.entity.Commit;

@Mapper(componentModel = "spring")
public interface CommitMapper {

	// Entity → RequestDto (FastAPI 호출용)
	@Mapping(source = "commitHash", target = "commit")
	CommitRequestDto toRequestDto(Commit commit);

	List<CommitRequestDto> toRequestDtoList(List<Commit> commits);
}
