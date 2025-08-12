package com.loggle.backend.global.config;

import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@SecurityScheme(
        name = "CookieAuth",
        type = SecuritySchemeType.APIKEY,
        in = io.swagger.v3.oas.annotations.enums.SecuritySchemeIn.COOKIE,
        paramName = "Authorization"
)
@Configuration
public class SwaggerConfig {

    // 기본 API 명세 정보 설정
    @Bean
    public OpenAPI openApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Loggle API")
                        .description("개발일지 & 회고 플랫폼 Loggle의 API 명세서입니다.")
                        .version("v1.0.0")
                        .contact(new Contact()
                                .name("Loggle Team")
                                .email("support@loggle.com")
                        )
                );
    }

    // Grouped API (선택사항): API 경로 그룹핑
    @Bean
    public GroupedOpenApi publicApi() {
        return GroupedOpenApi.builder()
                .group("v1")
                .pathsToMatch("/api/v1/**")
                .build();
    }
}
