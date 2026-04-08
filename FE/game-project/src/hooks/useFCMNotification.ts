"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/useGameStore";

async function showWebNotification(title: string, body: string) {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const options: NotificationOptions = {
    body,
    icon: "/assets/icons/icon-192.webp",
    badge: "/assets/icons/icon-192.webp",
  };

  if ("serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, options);
      return;
    } catch {
      // SW 실패 시 직접 생성으로 fallback
    }
  }
  new Notification(title, options);
}

export function useFCMNotification(accessToken: string | null) {
  useEffect(() => {
    if (!accessToken || typeof window === 'undefined') return;

    let unsubscribe: (() => void) | null = null;

    const subscribe = async () => {
      try {
        const [{ onMessage }, { getFirebaseMessaging }] = await Promise.all([
          import('firebase/messaging'),
          import('@/lib/firebase'),
        ]);

        const messaging = await getFirebaseMessaging();
        if (!messaging) return;

        unsubscribe = onMessage(messaging, async (payload) => {
          const { pushNotification, finishQuestByQuestId, triggerMarketRefresh } =
            useGameStore.getState();

          const title = payload.notification?.title ?? "알림";
          const body = payload.notification?.body ?? "";
          const data = payload.data ?? {};
          const eventType = data.eventType ?? "";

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

          if (Notification.permission === "granted") {
            await showWebNotification(title, body);
          } else {
            pushNotification(title, body);
          }
        });
      } catch {
        // firebase 미설정 환경에서는 무시
      }
    };

    subscribe();

    return () => {
      unsubscribe?.();
    };
  }, [accessToken]);
}
