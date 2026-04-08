package com.ssafy.srank.fcm.domain.entity;

import com.ssafy.srank.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "user_fcm_token")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserFcmToken extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 유저 1명당 토큰 1개 (unique)
    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    // FCM 토큰 값 (구글이 발급하는 긴 문자열)
    @Column(name = "token", nullable = false, length = 512)
    private String token;

    @Builder
    private UserFcmToken(Long userId, String token) {
        this.userId = userId;
        this.token = token;
    }

    public void updateToken(String token) {
        this.token = token;
    }
}
