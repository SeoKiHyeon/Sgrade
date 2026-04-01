package com.ssafy.srank.sse.application.listener;

import com.ssafy.srank.fcm.application.service.FcmService;
import com.ssafy.srank.sse.application.event.QuestCompletedEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class QuestNotificationListener {

    private final FcmService fcmService;

    /**
     * 퀘스트 완료 FCM 알림
     * AFTER_COMMIT 사용 이유: completeQuest()는 @Transactional 안에서 이벤트를 발행하므로
     * @EventListener를 쓰면 DB 커밋 전에 FCM이 전송됨 → 클라이언트가 알림 받고
     * 즉시 API 호출 시 아직 커밋 안 된 데이터를 읽을 수 있음
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleQuestCompleted(QuestCompletedEvent event) {
        fcmService.sendToUser(
                event.userId(),
                "퀘스트 완료!",
                event.message(),
                Map.of(
                        "eventType", "quest-complete",
                        "questId", String.valueOf(event.questId()),
                        "questType", event.questType()
                )
        );
    }
}