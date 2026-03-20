package com.ssafy.srank.presence.domain.entity;

import com.ssafy.srank.common.entity.BaseEntity;
import com.ssafy.srank.presence.domain.enums.PresenceServerType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "presence_online_snapshot_log",
        indexes = {
                @Index(name = "idx_presence_snapshot_server_measured_at", columnList = "server_type, measured_at")
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class PresenceOnlineSnapshotLog extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "presence_online_snapshot_log_id")
    private Long presenceOnlineSnapshotLogId;

    // Server type distinguishes prod/develop snapshots that may be written at the same wall-clock time.
    @Enumerated(EnumType.STRING)
    @Column(name = "server_type", nullable = false, length = 20)
    private PresenceServerType serverType;

    // Snapshot rows store the aggregated online count, not per-user heartbeat events.
    @Column(name = "online_user_count", nullable = false)
    private int onlineUserCount;

    @Column(name = "measured_at", nullable = false)
    private LocalDateTime measuredAt;
}
