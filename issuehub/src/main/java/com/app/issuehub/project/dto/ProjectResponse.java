package com.app.issuehub.project.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class ProjectResponse {
    private UUID id;
    private String name;
    private boolean owner;
}

