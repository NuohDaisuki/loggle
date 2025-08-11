package com.loggle.backend.domain.devlog.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.devlog.entity.DevlogTag;

public interface DevlogTagRepository extends JpaRepository<DevlogTag, Long> {
	List<DevlogTag> findByDevlog(Devlog devlog);

	void deleteByDevlog(Devlog devlog);

	void deleteAllByDevlogIn(List<Devlog> devlogs);

}
