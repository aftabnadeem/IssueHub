package com.app.issuehub.issue.dto;

import com.app.issuehub.issue.IssuePriority;
import com.app.issuehub.issue.IssueStatus;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class UpdateIssueRequest {

    private String title;
    private String description;

    private IssueStatus status;
    private IssuePriority priority;

    private UUID assignedTo;
}
