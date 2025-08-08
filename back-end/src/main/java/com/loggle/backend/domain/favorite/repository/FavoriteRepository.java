package com.loggle.backend.domain.favorite.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.favorite.entity.Favorite;
import com.loggle.backend.domain.user.entity.User;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

	boolean existsByUserAndDevlog(User user, Devlog devlog);

	void deleteByUserAndDevlog(User user, Devlog devlog);

	void deleteByDevlog(Devlog devlog);

	void deleteAllByDevlogIn(List<Devlog> devlogs);
}