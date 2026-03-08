package com.app.issuehub.issue.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class IssueAttachmentResponse {

    private UUID id;
    private String fileUrl;
    private String fileType;
}
