package com.app.issuehub.issue;

import com.app.issuehub.common.exception.BadRequestException;
import com.app.issuehub.common.exception.UnauthorizedException;
import com.app.issuehub.issue.dto.CreateIssueResponse;
import com.app.issuehub.issue.dto.IssueAttachmentResponse;
import com.app.issuehub.issue.dto.UpdateIssueRequest;
import com.app.issuehub.project.Project;
import com.app.issuehub.project.ProjectMember;
import com.app.issuehub.project.ProjectMemberRepository;
import com.app.issuehub.project.ProjectRole;
import com.app.issuehub.storage.FileStorageService;
import com.app.issuehub.User.User;
import com.app.issuehub.User.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class IssueService {

    private final IssueRepository issueRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final UserRepository userRepository;
    private final IssueAttachmentRepository attachmentRepository;
    private final FileStorageService fileStorageService;



    // --------------------------------------
    //          Saving attachments
    // --------------------------------------
    private void saveAttachments(Issue issue, List<MultipartFile> files, User user) {

        for (MultipartFile file : files) {

            String contentType = file.getContentType();
            AttachmentType type;

            if (contentType != null && contentType.startsWith("image/")) {
                type = AttachmentType.IMAGE;
            } else if (contentType != null && contentType.startsWith("video/")) {
                type = AttachmentType.VIDEO;
            } else {
                throw new BadRequestException("Only image or video files allowed");
            }

            String fileUrl = fileStorageService.store(file);

            IssueAttachment attachment = IssueAttachment.builder()
                    .issue(issue)
                    .fileUrl(fileUrl)
                    .fileType(type)
                    .build();

            attachmentRepository.save(attachment);
        }
    }



    // --------------------------------------
    //    Creating issue with attachments.
    // --------------------------------------
    @Transactional
    public Issue createIssueWithAttachments(
            UUID projectId,
            String title,
            String description,
            IssuePriority priority,
            UUID assignedTo,
            List<MultipartFile> files,
            User currentUser
    ) {

        // 1️⃣ Project membership check
        if (!projectMemberRepository.existsByProjectIdAndUserId(projectId, currentUser.getId())) {
            throw new BadRequestException("You are not a member of this project");
        }

        // 2️⃣ Validate title
        if (title == null || title.trim().isEmpty()) {
            throw new BadRequestException("Issue title is required");
        }

        // 3️⃣ Resolve assignee (optional)
        User assignee = null;
        if (assignedTo != null) {
            assignee = userRepository.findById(assignedTo)
                    .orElseThrow(() -> new BadRequestException("Assigned user not found"));
        }

        // 4️⃣ Create issue
        Issue issue = Issue.builder()
                .title(title.trim())
                .description(description)
                .project(Project.builder().id(projectId).build())
                .createdBy(currentUser)
                .assignedTo(assignee)
                .status(IssueStatus.TODO)
                .priority(priority != null ? priority : IssuePriority.MEDIUM)
                .build();

        issueRepository.save(issue);

        // 5️⃣ Handle attachments (optional)
        if (files != null && !files.isEmpty()) {
            saveAttachments(issue, files, currentUser);
        }

        return issue;
    }



    // --------------------------------------
    //  Fetching Issues based on projectId.
    // --------------------------------------
    @Transactional
    public List<CreateIssueResponse> getIssuesByProjectId(UUID projectId, User currentUser) {
        // 1️⃣ Project membership check
        if (!projectMemberRepository.existsByProjectIdAndUserId(projectId, currentUser.getId())) {
            throw new BadRequestException("You are not a member of this project");
        }

        return issueRepository.findAllByProjectIdOrderByCreatedAtAsc(projectId)
                .stream()
                .map(issue -> new CreateIssueResponse(
                        issue.getId(),
                        issue.getTitle(),
                        issue.getDescription(),
                        issue.getProject().getId(),
                        issue.getCreatedBy().getName(),
                        issue.getAssignedTo() != null ? issue.getAssignedTo().getName() : null,
                        issue.getStatus().name(),
                        issue.getPriority().name(),
                        issue.getCreatedAt(),
                        attachmentRepository.findAllByIssueId(issue.getId())
                        .stream()
                        .map( attachement -> new IssueAttachmentResponse(
                                attachement.getId(),
                                attachement.getFileUrl(),
                                attachement.getFileType().name()
                        )).collect(Collectors.toList())
                ))
                .collect(Collectors.toList());
    }


    // --------------------------------------
    //          Upadting Issue.
    // --------------------------------------
    public CreateIssueResponse updateIssue(UUID projectId, UUID issueId, UpdateIssueRequest request, User currentUser) {
        // 1️⃣ Membership check
        if (!projectMemberRepository.existsByProjectIdAndUserId(projectId, currentUser.getId())) {
            throw new BadRequestException("You are not a member of this project");
        }

        // 2️⃣ Issue existence check
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new BadRequestException("Issue not found"));

        // 3️⃣ Ensure issue belongs to project
        if (!issue.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Issue does not belong to this project");
        }

        // apply updates safely
        if( request.getTitle() != null ) {
            issue.setTitle(request.getTitle().trim());
        } 

        if( request.getDescription() != null ) {
            issue.setDescription(request.getDescription());
        } 

        if( request.getPriority() != null ) {
            issue.setPriority(request.getPriority());
        } 

        if( request.getStatus() != null ) {
            issue.setStatus(request.getStatus());
        }

        if( request.getAssignedTo() != null ) {
            User assignee = userRepository.findById(request.getAssignedTo())
                    .orElseThrow(() -> new BadRequestException("Assigned user not found"));
            issue.setAssignedTo(assignee);
        }

        issueRepository.save(issue);

        return new CreateIssueResponse(
                issue.getId(),
                issue.getTitle(),
                issue.getDescription(),
                issue.getProject().getId(),
                issue.getCreatedBy().getName(),
                issue.getAssignedTo() != null ? issue.getAssignedTo().getName() : null,
                issue.getStatus().name(),
                issue.getPriority().name(),
                issue.getCreatedAt(),
                attachmentRepository.findAllByIssueId(issue.getId())
                .stream()
                .map( attachement -> new IssueAttachmentResponse(
                        attachement.getId(),
                        attachement.getFileUrl(),
                        attachement.getFileType().name()
                )).collect(Collectors.toList())
        );
    }


    // --------------------------------------
    //          Deleting Issue.
    // --------------------------------------
    public void deleteIssue(UUID projectId, UUID issueId, User currentUser) {
        // 1️⃣ Verify membership
        ProjectMember member = projectMemberRepository
                .findByProjectIdAndUserId(projectId, currentUser.getId())
                .orElseThrow(() -> new UnauthorizedException("Not a project member"));

        // 2️⃣ Verify OWNER role
        if (member.getRole() != ProjectRole.OWNER) {
            throw new UnauthorizedException("Only project owner can delete issues");
        }

        // 3️⃣ Load issue.
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new BadRequestException("Issue not found"));


        // 4️⃣ Check if issue belongs to project
        if (!issue.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Issue does not belong to this project");
        }

        // 5️⃣ Delete issue
        issueRepository.deleteById(issueId);
    }


    

}
