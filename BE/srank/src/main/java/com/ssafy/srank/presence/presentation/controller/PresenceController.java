package com.ssafy.srank.presence.presentation.controller;

import com.ssafy.srank.common.response.ApiResponse;
import com.ssafy.srank.presence.application.service.PresenceService;
import com.ssafy.srank.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/presence")
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "presence", name = "enabled", havingValue = "true")
@Slf4j
public class PresenceController {

    private static final String PRESENCE_TAG = "[PRESENCE]";

    private final PresenceService presenceService;

    @PostMapping("/heartbeat")
    public ResponseEntity<ApiResponse<Void>> heartbeat() {
        Long userId = SecurityUtil.getCurrentUserId();
        presenceService.touch(userId);
        log.debug("{} stage=controller.heartbeat userId={}", PRESENCE_TAG, userId);
        return ResponseEntity.ok(ApiResponse.success());
    }
}
