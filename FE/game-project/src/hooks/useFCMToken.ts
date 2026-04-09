import { useEffect } from "react";
import { getToken } from "firebase/messaging";
import { getFirebaseMessaging } from "@/lib/firebase";

const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
const API_URL = process.env.NEXT_PUBLIC_API_URL;

/** 알림 권한 요청 (최초 1회, 로그인 후 호출) */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!("Notification" in window)) return "denied";
  if (Notification.permission !== "default") return Notification.permission;
  return await Notification.requestPermission();
}

export function useFCMToken(accessToken: string | null) {
  useEffect(() => {
    if (!accessToken) return;

    const registerToken = async () => {
      const messaging = await getFirebaseMessaging();
      if (!messaging) return;

      // 알림 권한 요청
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return;

      try {
        // 구글로부터 FCM 토큰 발급
        const token = await getToken(messaging, { vapidKey: VAPID_KEY });
        if (!token) return;

        // 발급받은 토큰을 서버에 저장
        await fetch(`${API_URL}/api/v1/notifications/fcm-token`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ token }),
        });
      } catch (e) {
        console.warn("[FCM] 토큰 등록 실패", e);
      }
    };

    registerToken();
  }, [accessToken]);
}
