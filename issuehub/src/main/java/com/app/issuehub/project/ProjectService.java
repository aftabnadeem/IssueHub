package com.app.issuehub.project;

import com.app.issuehub.common.exception.BadRequestException;
import com.app.issuehub.common.exception.UnauthorizedException;
import com.app.issuehub.project.dto.InviteListResponse;
import com.app.issuehub.project.dto.InviteProjectMemberRequest;
import com.app.issuehub.project.dto.ProjectResponse;
import com.app.issuehub.User.User;
import com.app.issuehub.User.UserRepository;

import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final ProjectInviteRepository projectInviteRepository;
    private final UserRepository userRepository;
    
    // --------------------------------------
    //            Project Create
    // --------------------------------------
    @Transactional
    public Project createProject(String name, User user) {

        if (name == null || name.trim().isEmpty()) {
            throw new BadRequestException("Project name is required");
        }

        // 1. Create project
        Project project = Project.builder()
                .name(name.trim())
                .owner(user)
                .build();

        projectRepository.save(project);

        // 2. Add creator as OWNER
        ProjectMember member = ProjectMember.builder()
                .project(project)
                .user(user)
                .role(ProjectRole.OWNER)
                .build();

        projectMemberRepository.save(member);

        return project;
    }

    // --------------------------------------
    //            Project List
    // --------------------------------------
    public List<ProjectResponse> getUserProjects(User user) {

        return projectMemberRepository.findAllByUserId(user.getId())
                .stream()
                .map(pm -> new ProjectResponse(
                        pm.getProject().getId(),
                        pm.getProject().getName(),
                        pm.getRole() == ProjectRole.OWNER
                ))
                .collect(Collectors.toList());
    }


        // --------------------------------------
        //            Project Invite
        // --------------------------------------
        @Transactional
        public void inviteMember(
                UUID projectId,
                InviteProjectMemberRequest request,
                User currentUser
        ) {

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new BadRequestException("Project not found"));

        // 1️⃣ Check OWNER permission
        ProjectMember inviter = projectMemberRepository
                .findByProjectIdAndUserId(projectId, currentUser.getId())
                .orElseThrow(() -> new UnauthorizedException("Not a project member"));

        if (inviter.getRole() != ProjectRole.OWNER) {
                throw new UnauthorizedException("Only project owner can invite members");
        }

        String email = request.getEmail().toLowerCase().trim();

        // 2️⃣ Prevent duplicate invite
        if (projectInviteRepository.existsByProjectIdAndEmail(projectId, email)) {
                throw new BadRequestException("User already invited");
        }

        // 3️⃣ If user exists, prevent inviting existing member
        userRepository.findByEmail(email).ifPresent(existingUser -> {
                if (projectMemberRepository.existsByProjectIdAndUserId(projectId, existingUser.getId())) {
                throw new BadRequestException("User is already a project member");
                }
        });

        // 4️⃣ Create invite (user may or may not exist)
        ProjectInvite invite = ProjectInvite.builder()
                .project(project)
                .email(email)
                .invitedBy(currentUser)
                .build();

        projectInviteRepository.save(invite);
        }


        // --------------------------------------
        //            Project Invite List
        // --------------------------------------
        public List<InviteListResponse> getInvites(User user) {
        return projectInviteRepository.findAllByEmail(user.getEmail().toLowerCase().trim()
                ).stream().map(invite -> new InviteListResponse(
                        invite.getId(),
                        invite.getProject().getId(),
                        invite.getProject().getName(),
                        invite.getEmail(),
                        invite.getInvitedBy().getName(),
                        invite.getInvitedAt()
                )
        ).collect(Collectors.toList());
        }


        // --------------------------------------
        //            Project Invite Accept
        // --------------------------------------
        @Transactional
        public void acceptInvite(UUID projectId, User currentUser) {

                String email = currentUser.getEmail().toLowerCase().trim();

                // 1️⃣ Find invite by project + email
                ProjectInvite invite = projectInviteRepository
                        .findByProjectIdAndEmail(projectId, email)
                        .orElseThrow(() -> new BadRequestException("No invite found for this project"));

                // 2️⃣ Prevent duplicate membership
                if (projectMemberRepository.existsByProjectIdAndUserId(projectId, currentUser.getId())) {
                throw new BadRequestException("User already a project member");
                }

                // 3️⃣ Create project membership
                ProjectMember member = ProjectMember.builder()
                        .project(invite.getProject())
                        .user(currentUser)
                        .role(ProjectRole.MEMBER)
                        .build();

                projectMemberRepository.save(member);

                // 4️⃣ Delete invite after acceptance
                projectInviteRepository.delete(invite);
        }


        // --------------------------------------
        //            Project Delete
        // --------------------------------------
        @Transactional
        public void deleteProject(UUID projectId, User currentUser) {

                // 1️⃣ Verify membership
                ProjectMember member = projectMemberRepository
                        .findByProjectIdAndUserId(projectId, currentUser.getId())
                        .orElseThrow(() -> new UnauthorizedException("Not a project member"));

                // 2️⃣ Verify OWNER role
                if (member.getRole() != ProjectRole.OWNER) {
                throw new UnauthorizedException("Only project owner can delete projects");
                }

                System.out.println("DELETE PROJECT");

                // Delete all project members
                projectMemberRepository.deleteByProjectId(projectId);

                // 3️⃣ Delete project
                projectRepository.deleteById(projectId);
        }


}
