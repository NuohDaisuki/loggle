package com.loggle.backend.domain.retro.dto.content;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class KPTContent {
	private String keep;
	private String problem;
	private String tryField; // try는 Java 예약어이므로 tryField로 명명
}