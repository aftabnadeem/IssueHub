package com.app.issuehub.issue;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collector;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.app.issuehub.User.User;
import com.app.issuehub.issue.dto.CreateIssueResponse;
import com.app.issuehub.issue.dto.IssueAttachmentResponse;
import com.app.issuehub.issue.dto.UpdateIssueRequest;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/projects/{projectId}/issues")
@RequiredArgsConstructor
public class IssueController {

    private final IssueService issueService;
    private final IssueAttachmentRepository attachmentRepository;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createIssue(
            @PathVariable UUID projectId,
            @RequestParam String title,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) IssuePriority priority,
            @RequestParam(required = false) UUID assignedTo,
            @RequestPart(required = false) List<MultipartFile> files,
            @AuthenticationPrincipal User user
    ) {

        Issue issue = issueService.createIssueWithAttachments(
                projectId,
                title,
                description,
                priority,
                assignedTo,
                files,
                user
        );

        List<IssueAttachmentResponse> attachments = attachmentRepository.findAllByIssueId(issue.getId()).stream(
        ).map( issueAttachemnt -> new IssueAttachmentResponse(
            issueAttachemnt.getId(), 
            issueAttachemnt.getFileUrl(), 
            issueAttachemnt.getFileType().name())
        ).collect(Collectors.toList());

        CreateIssueResponse response = new CreateIssueResponse(
            issue.getId(), 
            issue.getTitle(), 
            issue.getDescription(), 
            issue.getProject().getId(), 
            issue.getCreatedBy().getName(), 
            issue.getAssignedTo() != null ? issue.getAssignedTo().getName() : null, 
            issue.getStatus().name(), 
            issue.getPriority().name(), 
            issue.getCreatedAt(),
            attachments
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }


    // ----------------------------
    // Get Issues By Project Id
    // ----------------------------
    @GetMapping
    public List<CreateIssueResponse> getIssuesByProjectId(@PathVariable UUID projectId, @AuthenticationPrincipal User user) {
        return issueService.getIssuesByProjectId(projectId, user);
    }


    // ----------------------------
    // Update Issue By Id
    // ----------------------------
    @PatchMapping("/{issueId}")
    public CreateIssueResponse updateIssue(@PathVariable UUID projectId, @PathVariable UUID issueId, @RequestBody UpdateIssueRequest request,@AuthenticationPrincipal User user) {
        return issueService.updateIssue(projectId, issueId, request, user);
    }


    // ----------------------------
    // Delete Issue By Id
    // ----------------------------
    @DeleteMapping("/{issueId}")
    public ResponseEntity<?> deleteIssue(@PathVariable UUID projectId, @PathVariable UUID issueId, @AuthenticationPrincipal User user) {
        issueService.deleteIssue(projectId, issueId, user);
        return ResponseEntity.noContent().build();
    }
}
