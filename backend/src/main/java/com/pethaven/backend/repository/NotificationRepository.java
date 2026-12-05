package com.pethaven.backend.repository;

import com.pethaven.backend.entity.Notification;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findTop50ByUser_UserIdOrderByCreatedAtDesc(Long userId);

    long countByUser_UserIdAndReadFalse(Long userId);

    Optional<Notification> findByNotificationIdAndUser_UserId(Long notificationId, Long userId);

    @Modifying
    @Query("update Notification n set n.read = true where n.user.userId = :userId and n.read = false")
    int markAllRead(@Param("userId") Long userId);
}
