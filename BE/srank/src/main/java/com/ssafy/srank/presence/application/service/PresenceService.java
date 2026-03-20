package com.ssafy.srank.presence.application.service;

public interface PresenceService {

    void touch(Long userId);

    int refreshOnlineUserCount();
}
