package com.ssafy.srank.fcm.presentation;

import com.ssafy.srank.common.response.ApiResponse;
import com.ssafy.srank.fcm.domain.entity.UserFcmToken;
import com.ssafy.srank.fcm.repository.UserFcmTokenRepository;
import com.ssafy.srank.security.SecurityUtil;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class FcmController {

    private final UserFcmTokenRepository userFcmTokenRepository;

    public record FcmTokenRequest(@NotBlank String token) {}

    /**
     * FE에서 발급받은 FCM 토큰을 서버에 저장
     * 이미 토큰이 있으면 갱신, 없으면 새로 저장
     */
    @PostMapping("/fcm-token")
    public ApiResponse<Void> saveFcmToken(@Valid @RequestBody FcmTokenRequest request) {
        Long userId = SecurityUtil.getCurrentUserId();

        userFcmTokenRepository.findByUserId(userId).ifPresentOrElse(
                existing -> existing.updateToken(request.token()),
                () -> userFcmTokenRepository.save(
                        UserFcmToken.builder()
                                .userId(userId)
                                .token(request.token())
                                .build()
                )
        );

        return ApiResponse.success();
    }
}
