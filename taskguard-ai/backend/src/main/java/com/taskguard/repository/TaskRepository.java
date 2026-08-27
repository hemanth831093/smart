package com.taskguard.repository;

import com.taskguard.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, String> {

    List<Task> findByUserIdOrderByCreatedAtDesc(String userId);

    Optional<Task> findByIdAndUserId(String id, String userId);

    long countByUserIdAndStatus(String userId, String status);

    @Query("SELECT t FROM Task t WHERE t.user.id = :userId " +
           "AND (:search IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY t.createdAt DESC")
    List<Task> searchByUserId(@Param("userId") String userId, @Param("search") String search);

    @Query("SELECT t FROM Task t WHERE t.user.id = :userId " +
           "AND (:category IS NULL OR t.category = :category) " +
           "AND (:status IS NULL OR t.status = :status) " +
           "ORDER BY t.createdAt DESC")
    List<Task> filterByUserId(
            @Param("userId") String userId,
            @Param("category") String category,
            @Param("status") String status);

    @Query("SELECT t FROM Task t WHERE t.status = 'pending' " +
           "AND t.reminderDate = :date " +
           "AND t.reminderTime <= :time")
    List<Task> findPendingTasksDueForReminder(@Param("date") LocalDate date, @Param("time") LocalTime time);

    @Query("SELECT t FROM Task t LEFT JOIN FETCH t.user WHERE t.status = 'pending' " +
           "AND t.reminderDate IS NOT NULL " +
           "AND (t.reminderDate < :date OR (t.reminderDate = :date AND t.reminderTime <= :time))")
    List<Task> findPendingTasksMissed(@Param("date") LocalDate date, @Param("time") LocalTime time);

    List<Task> findByUserIdAndCreatedAtBetweenOrderByCreatedAtDesc(String userId, LocalDateTime start, LocalDateTime end);

    List<Task> findByUserIdAndStatusAndUpdatedAtBetween(String userId, String status, LocalDateTime start, LocalDateTime end);

    @Query("SELECT t.category, COUNT(t) FROM Task t WHERE t.user.id = :userId GROUP BY t.category")
    List<Object[]> countByCategory(@Param("userId") String userId);

    @Query("SELECT t.category, t.status, COUNT(t) FROM Task t WHERE t.user.id = :userId GROUP BY t.category, t.status")
    List<Object[]> countByCategoryAndStatus(@Param("userId") String userId);
}
