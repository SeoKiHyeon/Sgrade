package com.ssafy.srank.presence.application.service;

import com.ssafy.srank.presence.config.PresenceProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "presence", name = "enabled", havingValue = "true")
@Slf4j
public class PresenceServiceImpl implements PresenceService {

    private static final String PRESENCE_TAG = "[PRESENCE]";

    private final StringRedisTemplate stringRedisTemplate;
    private final PresenceProperties presenceProperties;

    @Override
    public void touch(Long userId) {
        long now = System.currentTimeMillis();
        String member = String.valueOf(userId);

        // Using userId as the member collapses duplicate tabs/devices into one logical user.
        stringRedisTemplate.opsForZSet()
                .add(presenceProperties.getKey(), member, now);

        log.debug("{} stage=touch userId={} key={} score={}",
                PRESENCE_TAG, userId, presenceProperties.getKey(), now);
    }

    @Override
    public int refreshOnlineUserCount() {
        long now = System.currentTimeMillis();
        double staleCutoff = now - (presenceProperties.getStaleSeconds() * 1000.0);
        ZSetOperations<String, String> zSetOperations = stringRedisTemplate.opsForZSet();

        zSetOperations.removeRangeByScore(
                presenceProperties.getKey(),
                Double.NEGATIVE_INFINITY,
                staleCutoff
        );

        Long count = zSetOperations.zCard(presenceProperties.getKey());
        int onlineUserCount = count != null ? count.intValue() : 0;

        log.debug("{} stage=refresh-count key={} staleCutoff={} onlineUsers={}",
                PRESENCE_TAG, presenceProperties.getKey(), staleCutoff, onlineUserCount);

        return onlineUserCount;
    }
}
