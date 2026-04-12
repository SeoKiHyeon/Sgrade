"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/useUserStore";
import { useGameStore } from "@/store/useGameStore";
import client from "@/lib/axios";
import { sendGAEvent } from "@/lib/gtag";

export default function KakaoCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const run = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const error = params.get("error");

      if (error || !code) {
        console.error("[KakaoCallback] error:", error);
        router.replace("/");
        return;
      }

      try {
        // 인가코드 → BE 직접 호출로 카카오 토큰 교환 + 로그인 처리
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
        const loginRes = await fetch(`${apiUrl}/api/v1/auth/kakao`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const loginData = await loginRes.json();

        if (loginData.success) {
          const { accessToken, refreshToken, isNewUser } = loginData.data;

          useUserStore.getState().setAuth(accessToken, { isNewUser, isGuest: false });
          if (refreshToken) useUserStore.getState().updateRefreshToken(refreshToken);
          useGameStore.getState().setAuth(accessToken);

          sendGAEvent("login_success", {
            user_type: isNewUser ? "new" : "returning",
          });

          if (isNewUser) {
            router.replace("/onboarding");
            return;
          }

          await loadUserData(accessToken);
          router.replace("/");
        } else {
          console.error("[KakaoCallback] login failed:", loginData);
          router.replace("/");
        }
      } catch (err: any) {
        console.error("[KakaoCallback] login error:", err);
        router.replace("/");
      }
    };

    run();
  }, [router]);

  return (
    <div className="bg-black text-white h-screen flex items-center justify-center font-dot text-2xl">
      로그인 중...
    </div>
  );
}

async function loadUserData(accessToken: string) {
  try {
    const profileRes = await client.get("/api/v1/users/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (profileRes.data.success) {
      useUserStore.getState().setProfile(profileRes.data.data);
      const { gold, coin, nickname } = profileRes.data.data;
      useGameStore.getState().setResources(gold, coin);
      useGameStore.getState().setNickname(nickname);
      useGameStore.getState().resetTutorialState();
    }
  } catch (e) {
    console.error("[loadUserData] profile error:", e);
  }

  try {
    const desksRes = await client.get("/api/v1/desks", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (desksRes.data.success) {
      useGameStore.getState().setDesksFromApi(desksRes.data.data);
    }
  } catch (e) {
    console.error("[loadUserData] desks error:", e);
  }

  try {
    const questsRes = await client.get("/api/v1/quests/active", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (questsRes.data.success && Array.isArray(questsRes.data.data)) {
      useGameStore.getState().syncActiveQuests(questsRes.data.data);
    }
  } catch (e) {
    console.error("[loadUserData] quests error:", e);
  }
}
