package com.loggle.backend.domain.devlog.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "개발일지 저장 요청")
public class DevlogCreateRequestDto {

	@NotNull(message = "devlogProjectId는 필수입니다.")
	private Long devlogProjectId;

	@NotBlank(message = "제목은 필수입니다.")
	@Size(max = 100, message = "100자 이내")
	private String title;

	private String content;

	@Size(max = 10, message = "태그는 최대 10개까지 가능합니다")
	private List<String> tags;

	@NotNull
	@Schema(description = "사용된 커밋 해시 목록")
	private List<String> selectedCommitHashes;
}
