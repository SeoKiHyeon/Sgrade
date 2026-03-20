package com.ssafy.srank.presence.application.service;

import java.time.LocalDateTime;

public interface PresenceSnapshotLogService {

    void saveSnapshot(int onlineUserCount, LocalDateTime measuredAt);
}
