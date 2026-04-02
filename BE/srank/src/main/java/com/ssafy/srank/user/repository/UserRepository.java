package com.ssafy.srank.user.repository;

import com.ssafy.srank.user.domain.entity.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // 카카오 로그인 유저 조회
    Optional<User> findByKakaoId(Long kakaoId);

    // 게스트 로그인 유저 조회
    Optional<User> findByDeviceId(String deviceId);

    // 이메일로 유저 조회 (중복 가입 방지)
    Optional<User> findByEmail(String email);

    // 닉네임 중복 확인 (탈퇴 유저 제외)
    boolean existsByNicknameAndDeletedAtIsNull(String nickname);

    // 비관적 락으로 유저 조회 (골드 차감 등 동시성 제어)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from User u where u.userId = :userId")
    Optional<User> findByIdForUpdate(@Param("userId") Long userId);
}
