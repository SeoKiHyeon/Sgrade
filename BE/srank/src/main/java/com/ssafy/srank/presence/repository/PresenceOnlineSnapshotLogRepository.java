package com.ssafy.srank.presence.repository;

import com.ssafy.srank.presence.domain.entity.PresenceOnlineSnapshotLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PresenceOnlineSnapshotLogRepository extends JpaRepository<PresenceOnlineSnapshotLog, Long> {
}
