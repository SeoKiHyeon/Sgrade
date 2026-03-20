package com.ssafy.srank.presence.config;

import com.ssafy.srank.presence.domain.enums.PresenceServerType;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "presence")
@Getter
@Setter
public class PresenceProperties {

    private boolean enabled;
    private String key;
    private long heartbeatIntervalSeconds;
    private long staleSeconds;
    private long metricRefreshMs;
    // SERVER_TYPE from .env is validated against the enum during property binding.
    private PresenceServerType serverType;
}
