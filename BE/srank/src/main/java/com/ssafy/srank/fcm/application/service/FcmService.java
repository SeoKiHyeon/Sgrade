package com.ssafy.srank.fcm.application.service;

import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingException;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import com.ssafy.srank.fcm.domain.entity.UserFcmToken;
import com.ssafy.srank.fcm.repository.UserFcmTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class FcmService {

    private final FirebaseMessaging firebaseMessaging;
    private final UserFcmTokenRepository userFcmTokenRepository;

    /**
     * userId로 FCM 토큰을 조회해서 알림 전송
     *
     * @param userId    알림 받을 유저 ID
     * @param title     알림 제목
     * @param body      알림 내용
     * @param data      추가 데이터 (이벤트 이름, questId 등) — FE에서 읽을 수 있음
     */
    public void sendToUser(Long userId, String title, String body, Map<String, String> data) {
        UserFcmToken fcmToken = userFcmTokenRepository.findByUserId(userId).orElse(null);

        if (fcmToken == null) {
            log.warn("[FCM] 토큰 없음 userId={}", userId);
            return;
        }

        Message.Builder messageBuilder = Message.builder()
                .setToken(fcmToken.getToken())
                .setNotification(Notification.builder()
                        .setTitle(title)
                        .setBody(body)
                        .build());

        if (data != null && !data.isEmpty()) {
            messageBuilder.putAllData(data);
        }

        try {
            String response = firebaseMessaging.send(messageBuilder.build());
            log.debug("[FCM] 전송 성공 userId={} response={}", userId, response);
        } catch (FirebaseMessagingException e) {
            log.warn("[FCM] 전송 실패 userId={} error={}", userId, e.getMessage());
        }
    }
}
