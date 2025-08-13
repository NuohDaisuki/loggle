package com.loggle.backend.domain.retroproject.dto;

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
public class RetroProjectPermissionResponseDto {
	private boolean isOwner;
	private boolean canRead;
	private boolean canManageProject; // 프로젝트 수정/삭제/초대
	private boolean canManageFolders; // 폴더 생성/수정/삭제
	private boolean canManageRetros;  // 회고 생성/수정/삭제
}
