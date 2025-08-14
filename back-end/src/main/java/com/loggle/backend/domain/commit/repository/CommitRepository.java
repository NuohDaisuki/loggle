package com.loggle.backend.domain.commit.repository;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.loggle.backend.domain.commit.entity.Commit;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;

public interface CommitRepository extends JpaRepository<Commit, Long> {
	List<Commit> findAllByDevlogProjectAndCommitDateAfter(DevlogProject project, OffsetDateTime commitDate);

	List<Commit> findAllByDevlogProject(DevlogProject project);

	List<Commit> findAllByDevlogProjectAndCommitIn(DevlogProject project, List<String> selectedCommitHashes);

	@Modifying
	@Query("UPDATE Commit c SET c.isUsed = true WHERE c.devlogProject = :project AND c.commit IN :commitHashes")
	void markCommitsAsUsed(
		@Param("project") DevlogProject project,
		@Param("commitHashes") List<String> commitHashes
	);
}
