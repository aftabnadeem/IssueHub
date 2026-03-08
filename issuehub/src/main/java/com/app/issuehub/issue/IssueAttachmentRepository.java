package com.app.issuehub.issue;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface IssueAttachmentRepository
        extends JpaRepository<IssueAttachment, UUID> {

        List<IssueAttachment> findAllByIssueId(UUID issueId);
}
