package com.loggle.backend.domain.retrofolder.dto;

import com.loggle.backend.domain.retrofolder.type.TemplateType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "회고 폴더 상세 목록 응답 DTO")
public class RetroFolderDetailDto {
    private String title;
    private String description;
    private TemplateType template;
    // TODO : 팀원들의 회고 목록 List 형식으로 전달
    // TODO: 팀의 경우 AI 분석 결과까지 추가
}
