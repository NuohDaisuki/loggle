package com.loggle.backend.domain.commit.repository;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.commit.entity.Commit;
import com.loggle.backend.domain.devlogproject.entity.DevlogProject;

public interface CommitRepository extends JpaRepository<Commit, Long> {
	List<Commit> findAllByDevlogProjectAndCommitDateAfter(DevlogProject project, OffsetDateTime commitDate);

	List<Commit> findAllByDevlogProject(DevlogProject project);

	List<Commit> findAllByDevlogProjectAndCommitIn(DevlogProject project, List<String> selectedCommitHashes);
}
