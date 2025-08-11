package com.loggle.backend.domain.retro.dto.content;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CSSContent {
	private String continueField; // continue는 Java 예약어이므로 continueField로 명명
	private String stop;
	private String start;
}