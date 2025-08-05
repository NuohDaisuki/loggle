package com.loggle.backend.domain.commit.dto;

import java.time.OffsetDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "커밋 얻기 응답 DTO (FastAPI 응답용)")
public class CommitFetchResponseDto {

	@NotBlank
	private String commit;

	@NotNull
	private OffsetDateTime commitDate;

	private String oldFile;
	private String newFile;

	// private String oldContents;
	// private String newContents;
	private String diff;

	private String message;
	private String repos;

	private int additions;
	private int deletions;

	private String status;
	private String lang;
	private String license;
}
