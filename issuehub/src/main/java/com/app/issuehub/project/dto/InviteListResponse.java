package com.app.issuehub.project.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class InviteListResponse {
    private UUID id;
    private UUID projectId;
    private String projectName;
    private String email;
    private String invitedBy;
    private LocalDateTime invitedAt;
}
