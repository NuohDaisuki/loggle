package com.loggle.backend.domain.commit.dto;

import java.time.OffsetDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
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
@Schema(description = "요약 요청 DTO (FastAPI 요약 요청용, 커밋데이터 담는 용도)")
public class ReportRequestDto {

	private String commit;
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
