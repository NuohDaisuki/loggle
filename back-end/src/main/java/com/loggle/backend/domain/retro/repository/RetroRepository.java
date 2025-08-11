package com.loggle.backend.domain.retro.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.retro.entity.Retro;
import com.loggle.backend.domain.retrofolder.entity.RetroFolder;
import com.loggle.backend.domain.retroproject.entity.RetroProject;
import com.loggle.backend.domain.user.entity.User;

public interface RetroRepository extends JpaRepository<Retro, Long> {
	// 특정 회고 프로젝트의 모든 회고 조회
	List<Retro> findByRetroProject(RetroProject retroProject);

	// 특정 회고 폴더의 모든 회고 조회
	List<Retro> findByRetroFolder(RetroFolder retroFolder);

	List<Retro> findByUser(User user);

	// 특정 회고 프로젝트의 모든 회고 삭제
	void deleteByRetroProject(RetroProject retroProject);

	// 특정 회고 프로젝트에서 특정 사용자가 작성한 회고들 조회 (닉네임 변경 시 사용)
	List<Retro> findByRetroProjectAndUser(RetroProject retroProject, User user);

}