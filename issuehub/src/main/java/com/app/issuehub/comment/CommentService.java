package com.app.issuehub.comment;

import com.app.issuehub.comment.dto.AttachmentResponse;
import com.app.issuehub.comment.dto.CommentResponse;
import com.app.issuehub.common.exception.BadRequestException;
import com.app.issuehub.common.exception.UnauthorizedException;
import com.app.issuehub.issue.Issue;
import com.app.issuehub.issue.IssueRepository;
import com.app.issuehub.project.ProjectMember;
import com.app.issuehub.project.ProjectMemberRepository;
import com.app.issuehub.project.ProjectRole;
import com.app.issuehub.storage.FileStorageService;
import com.app.issuehub.User.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final CommentAttachmentRepository commentAttachmentRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final IssueRepository issueRepository;
    private final FileStorageService fileStorageService; // ← your existing service

    // ─────────────────────────────────────────────────────────────────────────
    //  Add comment (with optional file attachments)
    // ─────────────────────────────────────────────────────────────────────────
    @Transactional
    public CommentResponse addComment(
            UUID issueId,
            String content,
            List<MultipartFile> files,
            User currentUser
    ) {
        if (content == null || content.trim().isEmpty()) {
            throw new BadRequestException("Comment content is required");
        }

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new BadRequestException("Issue not found"));

        UUID projectId = issue.getProject().getId();
        if (!projectMemberRepository.existsByProjectIdAndUserId(projectId, currentUser.getId())) {
            throw new BadRequestException("You are not a member of this project");
        }

        Comment comment = Comment.builder()
                .issue(issue)
                .createdBy(currentUser)
                .content(content.trim())
                .build();

        comment = commentRepository.save(comment);

        if (files != null && !files.isEmpty()) {
            List<CommentAttachment> attachments = new ArrayList<>();
            for (MultipartFile file : files) {
                if (file.isEmpty()) continue;
                String fileUrl  = fileStorageService.store(file);
                CommentFileType fileType = detectType(file);
                attachments.add(CommentAttachment.builder()
                        .comment(comment)
                        .fileUrl(fileUrl)
                        .fileType(fileType)
                        .build());
            }
            commentAttachmentRepository.saveAll(attachments);
            comment.setAttachments(attachments);
        }

        return toResponse(comment);
    }

    // ─────────────────────────────────────────────────────────────────────────
    //  Get comments by issue
    // ─────────────────────────────────────────────────────────────────────────
    public List<CommentResponse> getCommentsByIssueId(UUID issueId) {
        return commentRepository.findAllByIssueId(issueId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─────────────────────────────────────────────────────────────────────────
    //  Update comment — edit text and/or append new attachments
    // ─────────────────────────────────────────────────────────────────────────
    @Transactional
    public CommentResponse updateComment(
            UUID commentId,
            String content,
            List<MultipartFile> files,
            User currentUser
    ) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new BadRequestException("Comment not found"));

        if (!comment.getCreatedBy().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("You can only edit your own comments");
        }

        if (content != null && !content.trim().isEmpty()) {
            comment.setContent(content.trim());
        }

        if (files != null && !files.isEmpty()) {
            for (MultipartFile file : files) {
                if (file.isEmpty()) continue;
                String fileUrl  = fileStorageService.store(file);
                CommentFileType fileType = detectType(file);
                CommentAttachment attachment = CommentAttachment.builder()
                        .comment(comment)
                        .fileUrl(fileUrl)
                        .fileType(fileType)
                        .build();
                commentAttachmentRepository.save(attachment);
                comment.getAttachments().add(attachment);
            }
        }

        commentRepository.save(comment);
        return toResponse(comment);
    }

    // ─────────────────────────────────────────────────────────────────────────
    //  Delete comment — project owner OR comment author
    // ─────────────────────────────────────────────────────────────────────────
    @Transactional
    public void deleteComment(UUID commentId, User currentUser) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new BadRequestException("Comment not found"));

        Issue issue = issueRepository.findById(comment.getIssue().getId())
                .orElseThrow(() -> new BadRequestException("Issue not found"));

        UUID projectId = issue.getProject().getId();
        ProjectMember member = projectMemberRepository
                .findByProjectIdAndUserId(projectId, currentUser.getId())
                .orElseThrow(() -> new UnauthorizedException("Not a project member"));

        boolean isProjectOwner = member.getRole() == ProjectRole.OWNER;
        boolean isAuthor = comment.getCreatedBy().getId().equals(currentUser.getId());

        if (!isProjectOwner && !isAuthor) {
            throw new UnauthorizedException("Not authorised to delete this comment");
        }

        commentRepository.deleteById(commentId);
    }

    // ─────────────────────────────────────────────────────────────────────────
    //  Delete a single attachment from a comment (author only)
    // ─────────────────────────────────────────────────────────────────────────
    @Transactional
    public void deleteAttachment(UUID attachmentId, User currentUser) {
        CommentAttachment attachment = commentAttachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new BadRequestException("Attachment not found"));

        if (!attachment.getComment().getCreatedBy().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("You can only remove attachments from your own comments");
        }

        commentAttachmentRepository.deleteById(attachmentId);
    }

    // ─────────────────────────────────────────────────────────────────────────
    //  Helpers
    // ─────────────────────────────────────────────────────────────────────────

    /** Infer CommentFileType from the multipart content-type. */
    private CommentFileType detectType(MultipartFile file) {
        String ct = file.getContentType();
        if (ct == null)              return CommentFileType.OTHER;
        if (ct.startsWith("image/")) return CommentFileType.IMAGE;
        if (ct.startsWith("video/")) return CommentFileType.VIDEO;
        return CommentFileType.OTHER;
    }

    private CommentResponse toResponse(Comment comment) {
        List<AttachmentResponse> attachmentResponses = comment.getAttachments()
                .stream()
                .map(a -> new AttachmentResponse(a.getId(), a.getFileUrl(), a.getFileType()))
                .collect(Collectors.toList());

        return new CommentResponse(
                comment.getId(),
                comment.getContent(),
                comment.getCreatedBy().getName(),
                comment.getCreatedAt(),
                attachmentResponses
        );
    }
}
