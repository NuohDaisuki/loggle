package com.loggle.backend.domain.retrofolder.dto;

import com.loggle.backend.domain.retrofolder.type.TemplateType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "회고 폴더 생성 요청 DTO")
public class RetroFolderCreateRequestDto {

    @NotNull(message = "retroProjectId 는 필수입니다.")
    private Long retroProjectId;

    @NotBlank(message = "제목은 필수입니다.")
    private String title;

    private String description;

    @NotNull(message = "템플릿 선택은 필수입니다.")
    private TemplateType template;
}
