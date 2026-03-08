package com.app.issuehub.project;

import com.app.issuehub.project.dto.CreateProjectRequest;
import com.app.issuehub.project.dto.CreateProjectResponse;
import com.app.issuehub.project.dto.InviteListResponse;
import com.app.issuehub.project.dto.InviteProjectMemberRequest;
import com.app.issuehub.project.dto.ProjectResponse;
import com.app.issuehub.User.User;
import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    // --------------------------------------
    //            Project Create
    // --------------------------------------
    @PostMapping
    public ResponseEntity<CreateProjectResponse> createProject(
            @RequestBody CreateProjectRequest request,
            @AuthenticationPrincipal User user
    ) {
        Project project = projectService.createProject(request.getName(), user);
        CreateProjectResponse response = new CreateProjectResponse(project.getId(), project.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }


    // --------------------------------------
    //            Project List
    // --------------------------------------
    @GetMapping
    public List<ProjectResponse> getProjects(@AuthenticationPrincipal User user) {
        return projectService.getUserProjects(user);
    }


    // --------------------------------------
    //            Project Invite
    // --------------------------------------
    @PostMapping("/{projectId}/invite")
    public ResponseEntity<?> inviteMember(@PathVariable UUID projectId, @RequestBody InviteProjectMemberRequest request, @AuthenticationPrincipal User user) {
        projectService.inviteMember(projectId, request, user);
        return ResponseEntity.ok().build();
    }


    // --------------------------------------
    //            Project Invite List
    // --------------------------------------
    @GetMapping("/invites")
    public List<InviteListResponse> getInvites(@AuthenticationPrincipal User user) {
        return projectService.getInvites(user);
        }



    // --------------------------------------
    //            Project Invite Accept
    // --------------------------------------
    @PostMapping("/{projectId}/accept-invite")
    public ResponseEntity<?> acceptInvite(@PathVariable UUID projectId, @AuthenticationPrincipal User user) {
        projectService.acceptInvite(projectId, user);
        return ResponseEntity.ok().build();
    }


    // --------------------------------------
    //            Project Delete
    // --------------------------------------
    @DeleteMapping("/{projectId}")
    public ResponseEntity<?> deleteProject(@PathVariable UUID projectId, @AuthenticationPrincipal User user) {
        projectService.deleteProject(projectId, user);
        return ResponseEntity.ok().build();
    }
}

