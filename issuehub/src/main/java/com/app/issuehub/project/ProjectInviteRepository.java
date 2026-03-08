package com.app.issuehub.project;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProjectInviteRepository extends JpaRepository<ProjectInvite, UUID> {

    boolean existsByProjectIdAndEmail(UUID projectId, String email);

    Optional<ProjectInvite> findByProjectIdAndEmail(UUID projectId, String email);

    List<ProjectInvite> findAllByEmail(String email);
}

