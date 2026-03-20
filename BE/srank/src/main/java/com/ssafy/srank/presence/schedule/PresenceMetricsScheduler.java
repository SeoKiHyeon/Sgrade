package com.ssafy.srank.presence.schedule;

import com.ssafy.srank.presence.application.metric.PresenceMetrics;
import com.ssafy.srank.presence.application.service.PresenceSnapshotLogService;
import com.ssafy.srank.presence.application.service.PresenceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "presence", name = "enabled", havingValue = "true")
@Slf4j
public class PresenceMetricsScheduler {

    private static final String PRESENCE_TAG = "[PRESENCE]";

    private final PresenceService presenceService;
    private final PresenceMetrics presenceMetrics;
    private final PresenceSnapshotLogService presenceSnapshotLogService;

    @Scheduled(fixedDelayString = "${presence.metric-refresh-ms}")
    public void refreshMetrics() {
        LocalDateTime measuredAt = LocalDateTime.now();
        try {
            int onlineUserCount = presenceService.refreshOnlineUserCount();
            // Prometheus scrapes an in-memory gauge while Redis cleanup stays on the scheduler cadence.
            presenceMetrics.setOnlineUsers(onlineUserCount);
            // Snapshot persistence is best-effort analytics and should not block metric refresh.
            presenceSnapshotLogService.saveSnapshot(onlineUserCount, measuredAt);
            log.debug("{} stage=scheduler.refresh onlineUsers={}", PRESENCE_TAG, onlineUserCount);
        } catch (RuntimeException e) {
            log.error("{} stage=scheduler.refresh.failed exception={}",
                    PRESENCE_TAG, e.getClass().getSimpleName(), e);
        }
    }
}
