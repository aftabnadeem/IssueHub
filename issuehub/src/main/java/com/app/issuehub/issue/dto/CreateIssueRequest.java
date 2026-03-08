package com.app.issuehub.issue.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

import com.app.issuehub.issue.IssuePriority;

@Getter
@Setter
public class CreateIssueRequest {

    private String title;
    private String description;
    private IssuePriority priority;

    // Optional
    private UUID assignedTo;
}
