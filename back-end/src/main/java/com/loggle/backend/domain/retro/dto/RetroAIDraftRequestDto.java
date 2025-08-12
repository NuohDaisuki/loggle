package com.loggle.backend.domain.retro.dto;

import java.util.List;

import com.loggle.backend.domain.retrofolder.type.TemplateType;

import io.swagger.v3.oas.annotations.media.Schema;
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
@Schema(description = "AI 회고 초안 생성 요청")
public class RetroAIDraftRequestDto {

	@NotNull(message = "회고 프로젝트 ID는 필수입니다.")
	private Long retroProjectId;

	private Long retroFolderId; // 팀 프로젝트용, 개인은 null

	@Schema(description = "템플릿 타입 (개인 프로젝트만)", allowableValues = {"KPT", "TIL", "CSS", "NONE"})
	private TemplateType template; // 개인 프로젝트용, 팀은 폴더 템플릿 사용

	@NotNull(message = "개발일지 ID 목록은 필수입니다.")
	@Size(min = 1, message = "최소 1개 이상의 개발일지가 필요합니다.")
	private List<Long> devlogIds;
}