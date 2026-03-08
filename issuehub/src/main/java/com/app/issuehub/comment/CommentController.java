package com.app.issuehub.comment;

import com.app.issuehub.comment.dto.CommentResponse;
import com.app.issuehub.User.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/issues/{issueId}/comments")
public class CommentController {

    private final CommentService commentService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CommentResponse> addComment(
            @PathVariable UUID issueId,
            @RequestParam("content") String content,                               // ← @RequestParam not @RequestPart
            @RequestPart(value = "files", required = false) List<MultipartFile> files,
            @AuthenticationPrincipal User user
    ) {
        CommentResponse response = commentService.addComment(issueId, content, files, user);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public List<CommentResponse> getCommentsByIssueId(@PathVariable UUID issueId) {
        return commentService.getCommentsByIssueId(issueId);
    }

    @PatchMapping(value = "/{commentId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public CommentResponse updateComment(
            @PathVariable UUID issueId,
            @PathVariable UUID commentId,
            @RequestParam(value = "content", required = false) String content,     // ← @RequestParam not @RequestPart
            @RequestPart(value = "files", required = false) List<MultipartFile> files,
            @AuthenticationPrincipal User user
    ) {
        return commentService.updateComment(commentId, content, files, user);
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<?> deleteComment(
            @PathVariable UUID issueId,
            @PathVariable UUID commentId,
            @AuthenticationPrincipal User user
    ) {
        commentService.deleteComment(commentId, user);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{commentId}/attachments/{attachmentId}")
    public ResponseEntity<?> deleteAttachment(
            @PathVariable UUID issueId,
            @PathVariable UUID commentId,
            @PathVariable UUID attachmentId,
            @AuthenticationPrincipal User user
    ) {
        commentService.deleteAttachment(attachmentId, user);
        return ResponseEntity.noContent().build();
    }
}