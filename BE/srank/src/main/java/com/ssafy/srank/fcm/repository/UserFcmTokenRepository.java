package com.ssafy.srank.fcm.repository;

import com.ssafy.srank.fcm.domain.entity.UserFcmToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserFcmTokenRepository extends JpaRepository<UserFcmToken, Long> {

    Optional<UserFcmToken> findByUserId(Long userId);
}
