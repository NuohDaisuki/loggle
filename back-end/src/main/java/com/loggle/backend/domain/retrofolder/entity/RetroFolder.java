package com.loggle.backend.domain.retrofolder.entity;

import com.loggle.backend.domain.retrofolder.type.TemplateType;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.global.util.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "retrospective_folder")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class RetroFolder extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long retroFolderId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "retro_project_id", nullable = false)
    private RetroProject retroProject;

    private String title;

    private String description;

    // 객체 타입
    @Enumerated(EnumType.STRING)
    private TemplateType template;

    public static RetroFolder create(RetroProject retroProject, String title, String description, TemplateType template) {
        return RetroFolder.builder()
                .retroProject(retroProject)
                .title(title)
                .description(description)
                .template(template)
                .build();
    }

    public void update(String title, String description, TemplateType template) {
        this.title = title;
        this.description = description;
        this.template = template;
    }
}
