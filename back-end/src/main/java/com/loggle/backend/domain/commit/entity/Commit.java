package com.loggle.backend.domain.commit.entity;

import static jakarta.persistence.FetchType.*;

import java.time.OffsetDateTime;

import com.loggle.backend.domain.devlogproject.entity.DevlogProject;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "git_commit")
public class Commit {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long commitId;

	@ManyToOne(fetch = LAZY)
	@JoinColumn(name = "devlog_project_id", nullable = false)
	private DevlogProject devlogProject;

	private String commit;

	private OffsetDateTime commitDate;

	private String oldFile;
	private String newFile;

	// @Column(columnDefinition = "TEXT")
	// private String oldContents;
	//
	// @Column(columnDefinition = "TEXT")
	// private String newContents;

	@Column(columnDefinition = "TEXT")
	private String diff;

	private String message;
	private String repos;
	private int additions;
	private int deletions;
	private String status;
	private String lang;
	private String license;

	// 새로 추가: AI 프리뷰에 사용되었는지 여부
	@Builder.Default
	@Column(nullable = false)
	private Boolean isUsed = false;
	
}
