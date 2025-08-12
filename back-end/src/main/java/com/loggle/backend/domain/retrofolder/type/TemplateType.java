package com.loggle.backend.domain.retrofolder.type;

import com.fasterxml.jackson.annotation.JsonCreator;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;

@Getter
@Schema(description = "회고 템플릿 타입")
public enum TemplateType {
    KPT, TIL, CSS, NONE;

    @JsonCreator
    public static TemplateType from(String value) {
        return TemplateType.valueOf(value.toUpperCase());
    }
}
