package com.ssafy.srank.user.domain.entity;

import com.ssafy.srank.common.entity.BaseEntity;
import com.ssafy.srank.common.exception.BusinessException;
import com.ssafy.srank.common.exception.ErrorCode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "users",
        uniqueConstraints = {
                @UniqueConstraint(name = "uq_users_kakao_id", columnNames = "kakao_id"),
                @UniqueConstraint(name = "uq_users_device_id", columnNames = "device_id"),
                @UniqueConstraint(name = "uq_users_email", columnNames = "email")
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class User extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long userId;

    // 카카오 로그인 시 저장되는 카카오 고유 식별자 (게스트는 null)
    @Column(name = "kakao_id", nullable = true)
    private Long kakaoId;

    // 게스트 로그인 시 저장되는 프론트 UUID (카카오는 null)
    @Column(name = "device_id", nullable = true, length = 255)
    private String deviceId;

    // 로그인 제공자 구분: "KAKAO" | "GUEST"
    @Column(name = "provider", nullable = false, length = 20)
    private String provider;

    // 카카오 이메일 (동의 시에만 존재, 게스트는 null)
    @Column(name = "email", nullable = true, length = 255)
    private String email;

    @Column(name = "nickname", length = 50)
    private String nickname;

    @Builder.Default
    @Column(name = "level", nullable = false)
    private int level = 0;

    @Builder.Default
    @Column(name = "gold", nullable = false)
    private long gold = 0L;

    @Builder.Default
    @Column(name = "coin", nullable = false)
    private long coin = 0L;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    public boolean isWithdrawn() {
        return deletedAt != null;
    }

    public void updateNickname(String nickname) {
        this.nickname = nickname;
    }

    public void spendGold(long amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("amount must be positive");
        }
        if (gold < amount) {
            throw new IllegalStateException("insufficient gold");
        }
        this.gold -= amount;
    }

    public void withdraw() {
        this.deletedAt = LocalDateTime.now();
    }

    public void increaseGold(Long gold) {
        if (gold == null || gold < 0) {
            throw new BusinessException(ErrorCode.GOLD_INVALID_AMOUNT);
        }
        this.gold += gold;
    }

    public void decreaseGold(Long gold) {
        if (gold == null || gold < 0) {
            throw new BusinessException(ErrorCode.GOLD_INVALID_AMOUNT);
        }
        if (this.gold - gold < 0) throw new BusinessException(ErrorCode.GOLD_INSUFFICIENT);
        this.gold -= gold;
    }

    public void levelUp() {
        this.level++;
    }

    public void increaseCoin(Long coin) {
        if (coin == null || coin < 0) {
            throw new BusinessException(ErrorCode.COIN_INVALID_AMOUNT);
        }
        this.coin += coin;
    }

    public void decreaseCoin(Long coin) {
        if (coin == null || coin < 0) {
            throw new BusinessException(ErrorCode.COIN_INVALID_AMOUNT);
        }
        if (this.coin - coin < 0) throw new BusinessException(ErrorCode.COIN_INSUFFICIENT);
        this.coin -= coin;
    }
}
