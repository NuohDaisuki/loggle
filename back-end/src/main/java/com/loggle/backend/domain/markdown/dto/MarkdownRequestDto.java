package com.loggle.backend.domain.markdown.dto;

import java.util.List;

import lombok.Data;

@Data
public class MarkdownRequestDto {
	private List<Long> devlogIds;
	private String prompt; // optional
}