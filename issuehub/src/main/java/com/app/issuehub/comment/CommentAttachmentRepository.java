package com.app.issuehub.comment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CommentAttachmentRepository extends JpaRepository<CommentAttachment, UUID> {
    List<CommentAttachment> findAllByCommentId(UUID commentId);
}
