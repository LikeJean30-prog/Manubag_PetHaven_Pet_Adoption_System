package com.pethaven.backend.repository;

import com.pethaven.backend.entity.DeviceToken;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DeviceTokenRepository extends JpaRepository<DeviceToken, Long> {

    Optional<DeviceToken> findByFcmToken(String fcmToken);

    List<DeviceToken> findByUser_UserId(Long userId);

    @Modifying
    @Query("delete from DeviceToken d where d.fcmToken in :tokens")
    int deleteByFcmTokenIn(@Param("tokens") Collection<String> tokens);

    @Modifying
    @Query("delete from DeviceToken d where d.fcmToken = :token and d.user.userId = :userId")
    int deleteForUser(@Param("token") String token, @Param("userId") Long userId);
}
