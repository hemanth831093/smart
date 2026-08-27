package com.taskguard.repository;

import com.taskguard.entity.TrustedContact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TrustedContactRepository extends JpaRepository<TrustedContact, String> {
    List<TrustedContact> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<TrustedContact> findByIdAndUserId(String id, String userId);
    boolean existsByUserIdAndEmail(String userId, String email);
    List<TrustedContact> findByUserId(String userId);
}
