package com.app.issuehub.issue;

import com.app.issuehub.project.Project;
import com.app.issuehub.User.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "issues")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Issue {

    @Id
    @GeneratedValue
    @Column(columnDefinition = "uuid")
    private UUID id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Issue always belongs to a project
    @ManyToOne(optional = false)
    @JoinColumn(name = "project_id")
    private Project project;

    // Who created the issue
    @ManyToOne(optional = false)
    @JoinColumn(name = "created_by")
    private User createdBy;

    // Assigned user (nullable)
    @ManyToOne
    @JoinColumn(name = "assigned_to")
    private User assignedTo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IssueStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IssuePriority priority;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
