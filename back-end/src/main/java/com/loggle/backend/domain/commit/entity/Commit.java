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
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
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

	@Column(columnDefinition = "TEXT")
	private String oldContents;

	@Column(columnDefinition = "TEXT")
	private String newContents;

	@Column(columnDefinition = "TEXT")
	private String diff;

	private String message;
	private String repos;
	private int additions;
	private int deletions;
	private String status;
	private String lang;
	private String license;

	public static Commit create(
		DevlogProject project, String commitHash, OffsetDateTime date,
		String oldFile, String newFile, String oldContents, String newContents,
		String diff, String message, String repos, int additions, int deletions,
		String status, String lang, String license
	) {
		return Commit.builder()
			.devlogProject(project)
			.commit(commitHash)
			.commitDate(date)
			.oldFile(oldFile)
			.newFile(newFile)
			.oldContents(oldContents)
			.newContents(newContents)
			.diff(diff)
			.message(message)
			.repos(repos)
			.additions(additions)
			.deletions(deletions)
			.status(status)
			.lang(lang)
			.license(license)
			.build();
	}
}
