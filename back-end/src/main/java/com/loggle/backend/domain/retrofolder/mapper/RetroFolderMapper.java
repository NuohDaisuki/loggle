package com.loggle.backend.domain.retrofolder.mapper;

import com.loggle.backend.domain.retrofolder.dto.RetroFolderDetailDto;
import com.loggle.backend.domain.retrofolder.dto.RetroFolderResponseDto;
import com.loggle.backend.domain.retrofolder.entity.RetroFolder;

public class RetroFolderMapper {

    public static RetroFolderResponseDto toDto(RetroFolder retroFolder) {
        return RetroFolderResponseDto.builder()
                .retroFolderId(retroFolder.getRetroFolderId())
                .title(retroFolder.getTitle())
                .createAt(retroFolder.getCreatedAt())
                .build();
    }

    public static RetroFolderDetailDto toDetailDto(RetroFolder retroFolder) {
        return RetroFolderDetailDto.builder()
                .title(retroFolder.getTitle())
                .description(retroFolder.getDescription())
                .template(retroFolder.getTemplate())
                .build();
    }
}
