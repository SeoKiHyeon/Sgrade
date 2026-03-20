package com.ssafy.srank.presence.application.metric;

import com.ssafy.srank.presence.config.PresenceProperties;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import lombok.Getter;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.concurrent.atomic.AtomicInteger;

@Component
@ConditionalOnProperty(prefix = "presence", name = "enabled", havingValue = "true")
public class PresenceMetrics {

    @Getter
    private final AtomicInteger onlineUsers = new AtomicInteger(0);

    public PresenceMetrics(MeterRegistry meterRegistry, PresenceProperties presenceProperties) {
        // Tagging by server type prevents prod and develop metrics from being conflated in Prometheus.
        Gauge.builder("srank_online_users", onlineUsers, AtomicInteger::get)
                .tag("server_type", presenceProperties.getServerType().name())
                .register(meterRegistry);
    }

    public void setOnlineUsers(int onlineUsers) {
        this.onlineUsers.set(onlineUsers);
    }
}
