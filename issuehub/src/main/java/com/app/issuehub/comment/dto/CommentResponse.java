package com.app.issuehub.comment.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@AllArgsConstructor
public class CommentResponse {
    private UUID id;
    private String content;
    private String createdBy;       // username / display name
    private LocalDateTime createdAt;
    private List<AttachmentResponse> attachments;
}
