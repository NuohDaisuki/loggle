package com.loggle.backend.domain.commit.dto;

import java.time.OffsetDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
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
@Schema(description = "커밋 얻기 요청 DTO (FastAPI 요청용)")
public class CommitFetchRequestDto {
	private String type; // "gitlab", "github"

	@NotBlank
	private String accessToken;

	@NotBlank
	private String repositoryUrl;

	private OffsetDateTime startDate;
}
