package com.loggle.backend.domain.devlog.entity;

import static jakarta.persistence.FetchType.*;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "devlog_tags", uniqueConstraints = {
	@UniqueConstraint(columnNames = {"devlog_id", "tag_id"})
})
public class DevlogTag {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = LAZY)
	@JoinColumn(name = "devlog_id", nullable = false)
	private Devlog devlog;

	@ManyToOne(fetch = LAZY)
	@JoinColumn(name = "tag_id", nullable = false)
	private Tag tag;

	public static DevlogTag of(Devlog devlog, Tag tag) {
		return DevlogTag.builder().devlog(devlog).tag(tag).build();
	}
}
