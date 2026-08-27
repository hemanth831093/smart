package com.taskguard.repository;

import com.taskguard.entity.AiVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiVerificationRepository extends JpaRepository<AiVerification, String> {
    List<AiVerification> findByTaskIdOrderByCreatedAtDesc(String taskId);
    List<AiVerification> findByTaskIdAndTaskUserIdOrderByCreatedAtDesc(String taskId, String userId);

    void deleteByTaskId(String taskId);
}
