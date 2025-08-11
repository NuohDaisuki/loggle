package com.loggle.backend.domain.retroproject.repository;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.loggle.backend.domain.retroproject.entity.RetroProject;

import io.lettuce.core.dynamic.annotation.Param;

public interface RetroProjectRepository extends JpaRepository<RetroProject, Long> {

	@Query("""
			SELECT rp FROM RetroProject rp
			LEFT JOIN rp.retrospectiveMembers rm
			WHERE (rp.owner.userId = :userId OR rm.user.userId = :userId)
			  AND LOWER(rp.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
		""")
	List<RetroProject> findByUserAndNameContainingIgnoreCase(
		@Param("userId") long userId,
		@Param("keyword") String keyword,
		Sort sortOption);

	@Query("""
			SELECT rp FROM RetroProject rp
			LEFT JOIN rp.retrospectiveMembers rm
			WHERE rp.owner.userId = :userId OR rm.user.userId = :userId
		""")
	List<RetroProject> findByUser(@Param("userId") long userId, Sort sortOption);

	@Query("""
			SELECT rp FROM RetroProject rp
			LEFT JOIN rp.retrospectiveMembers rm
			WHERE (rm.user.userId = :userId OR rp.owner.userId = :userId)
			AND rp.isTeam = true
		""")
	List<RetroProject> findTeamProjects(@Param("userId") long userId);

	List<RetroProject> findByOwnerUserIdAndIsTeamFalse(Long userId); // 개인

}
