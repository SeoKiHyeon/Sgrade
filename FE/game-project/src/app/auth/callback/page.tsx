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
        // 1. 인가 코드 → 카카오 access token 교환 (서버사이드 라우트)
        const tokenRes = await fetch("/api/auth/kakao/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const tokenData = await tokenRes.json();

        if (!tokenRes.ok || !tokenData.access_token) {
          throw new Error("token exchange failed");
        }

        const accessToken: string = tokenData.access_token;

        // 2. 백엔드 로그인
        const loginRes = await client.post(
          "/api/v1/auth/login",
          {},
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        if (loginRes.data.success) {
          useUserStore.getState().setAuth(accessToken, loginRes.data.data);
          sendGAEvent("login_success", {
            user_type: loginRes.data.data.isNewUser ? "new" : "returning",
          });

          if (loginRes.data.data.isNewUser) {
            router.replace("/onboarding");
            return;
          }

          // 기존 유저 → 프로필 / 덱 / 퀘스트 로드
          await loadUserData(accessToken);
          router.replace("/");
        }
      } catch (err: any) {
        // 409 U002 — 이미 가입된 유저
        if (err.response?.status === 409 && err.response?.data?.error?.code === "U002") {
          const accessToken: string | null = useUserStore.getState().accessToken;
          if (accessToken) {
            await loadUserData(accessToken);
            router.replace("/");
            return;
          }
        }
        console.error("[KakaoCallback] backend login error:", err);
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
