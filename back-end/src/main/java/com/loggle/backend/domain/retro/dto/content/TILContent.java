package com.loggle.backend.domain.retro.dto.content;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TILContent {
	private String today;
	private String insight;
	private String learned;
}
