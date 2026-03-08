package com.app.issuehub.issue;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface IssueRepository extends JpaRepository<Issue, UUID> {

    List<Issue> findAllByProjectIdOrderByCreatedAtAsc(UUID projectId);
}
