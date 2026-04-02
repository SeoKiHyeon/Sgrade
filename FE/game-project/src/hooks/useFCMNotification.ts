"use client";

import { useEffect } from "react";
import { onMessage } from "firebase/messaging";
import { getFirebaseMessaging } from "@/lib/firebase";
import { useGameStore } from "@/store/useGameStore";

export function useFCMNotification(accessToken: string | null) {
  useEffect(() => {
    if (!accessToken) return;

    let unsubscribe: (() => void) | null = null;

    const subscribe = async () => {
      const messaging = await getFirebaseMessaging();
      if (!messaging) return;

      // 탭이 열려있는 상태(포그라운드)에서 메시지 수신
      unsubscribe = onMessage(messaging, (payload) => {
        const { pushNotification, finishQuestByQuestId, triggerMarketRefresh } =
          useGameStore.getState();

        const title = payload.notification?.title ?? "알림";
        const body = payload.notification?.body ?? "";
        const data = payload.data ?? {};
        const eventType = data.eventType ?? "";

        // 이벤트 종류에 따라 게임 상태 업데이트
        if (eventType === "quest-complete") {
          const questId = Number(data.questId);
          if (questId) finishQuestByQuestId(questId);
        }

        if (
          eventType === "market.sell.ready" ||
          eventType === "market.sell.completed" ||
          eventType === "market.buy.completed"
        ) {
          triggerMarketRefresh();
        }

        // 인앱 알림 표시
        pushNotification(title, body);
      });
    };

    subscribe();

    return () => {
      unsubscribe?.();
    };
  }, [accessToken]);
}
