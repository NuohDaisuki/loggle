package com.loggle.backend.domain.devlogproject.dto;

@Getter
@AllArgsConstructor
@Schema(description = "개발일지 프로젝트 수정 결과 DTO")
public class DevlogProjectUpdateResultDto {
	private Long devlogProjectId;
}