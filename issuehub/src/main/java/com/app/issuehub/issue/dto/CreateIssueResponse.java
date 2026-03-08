package com.app.issuehub.issue.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class CreateIssueResponse {
    private UUID id;

    private String title;

    private String description;

    private UUID projectId;

    private String createdBy;
    
    private String assignedTo;

    private String status;

    private String priority;

    private LocalDateTime createdAt;

    private List<IssueAttachmentResponse> attachments;
}
