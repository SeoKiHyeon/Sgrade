package com.ssafy.srank.presence.application.service;

import com.ssafy.srank.presence.config.PresenceProperties;
import com.ssafy.srank.presence.domain.entity.PresenceOnlineSnapshotLog;
import com.ssafy.srank.presence.repository.PresenceOnlineSnapshotLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "presence", name = "enabled", havingValue = "true")
@Slf4j
public class PresenceSnapshotLogServiceImpl implements PresenceSnapshotLogService {

    private static final String PRESENCE_TAG = "[PRESENCE]";

    private final PresenceOnlineSnapshotLogRepository snapshotLogRepository;
    private final PresenceProperties presenceProperties;

    @Override
    @Transactional
    public void saveSnapshot(int onlineUserCount, LocalDateTime measuredAt) {
        // One row per scheduler tick keeps the DB log lightweight compared with per-heartbeat persistence.
        snapshotLogRepository.save(PresenceOnlineSnapshotLog.builder()
                .serverType(presenceProperties.getServerType())
                .onlineUserCount(onlineUserCount)
                .measuredAt(measuredAt)
                .build());

        log.debug("{} stage=snapshot.saved serverType={} onlineUsers={} measuredAt={}",
                PRESENCE_TAG, presenceProperties.getServerType(), onlineUserCount, measuredAt);
    }
}
