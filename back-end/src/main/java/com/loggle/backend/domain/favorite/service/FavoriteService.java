package com.loggle.backend.domain.favorite.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.loggle.backend.domain.devlog.entity.Devlog;
import com.loggle.backend.domain.favorite.entity.Favorite;
import com.loggle.backend.domain.favorite.repository.FavoriteRepository;
import com.loggle.backend.domain.user.entity.User;
import com.loggle.backend.global.util.EntityValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class FavoriteService {

	private final FavoriteRepository favoriteRepository;
	private final EntityValidator validator;

	public void create(Long userId, Long devlogId) {
		User user = validator.validateUser(userId);
		Devlog devlog = validator.validateDevlog(devlogId);
		validator.validateDevlogOwnership(devlog, user);

		if (favoriteRepository.existsByUserAndDevlog(user, devlog)) {
			throw new IllegalStateException("이미 즐겨찾기된 개발일지입니다.");
		}

		favoriteRepository.save(Favorite.create(user, devlog));
	}

	public void delete(Long userId, Long devlogId) {
		User user = validator.validateUser(userId);
		Devlog devlog = validator.validateDevlog(devlogId);
		favoriteRepository.deleteByUserAndDevlog(user, devlog);
	}

}
