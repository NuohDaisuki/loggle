package com.loggle.backend.domain.devlog.entity;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "devlog_tag")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class DevlogTag {

	@EmbeddedId
	private DevlogTagId id;

	@ManyToOne(fetch = FetchType.LAZY)
	@MapsId("devlogId")
	@JoinColumn(name = "devlog_id")
	private Devlog devlog;

	@ManyToOne(fetch = FetchType.LAZY)
	@MapsId("tagId")
	@JoinColumn(name = "tag_id")
	private Tag tag;

	public static DevlogTag create(Devlog devlog, Tag tag) {

		DevlogTagId id = new DevlogTagId(
			devlog.getDevlogId(),
			tag.getTagId()
		);

		DevlogTag devlogTag = new DevlogTag();
		devlogTag.id = id;
		devlogTag.devlog = devlog;
		devlogTag.tag = tag;
		
		return devlogTag;
	}
}
