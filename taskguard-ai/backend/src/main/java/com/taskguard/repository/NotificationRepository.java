package com.taskguard.repository;

import com.taskguard.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, String> {

    @Query("SELECT n FROM Notification n LEFT JOIN FETCH n.task WHERE n.user.id = :userId ORDER BY n.createdAt DESC")
    List<Notification> findByUserIdOrderByCreatedAtDesc(@Param("userId") String userId);

    long countByUserIdAndStatus(String userId, String status);

    @Query("SELECT n FROM Notification n WHERE n.task.id = :taskId AND n.type = :type AND n.status = 'pending'")
    List<Notification> findPendingByTaskIdAndType(@Param("taskId") String taskId, @Param("type") String type);

    List<Notification> findByStatusOrderByCreatedAtAsc(String status);

    void deleteByTaskId(String taskId);
}
