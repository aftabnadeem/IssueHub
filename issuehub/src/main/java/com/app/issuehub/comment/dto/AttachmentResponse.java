package com.app.issuehub.comment.dto;

import com.app.issuehub.comment.CommentFileType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@AllArgsConstructor
public class AttachmentResponse {
    private UUID id;
    private String fileUrl;
    private CommentFileType fileType;
}
