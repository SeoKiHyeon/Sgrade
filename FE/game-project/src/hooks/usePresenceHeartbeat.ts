"use client";

import { useEffect } from "react";
import { usePrivy } from "@privy-io/react-auth";
import client from "@/lib/axios";
import { useUserStore } from "@/store/useUserStore";

const HEARTBEAT_INTERVAL_MS = 30_000;

export const usePresenceHeartbeat = () => {
  const { ready, authenticated, getAccessToken } = usePrivy();
  const isBackendAuthenticated = useUserStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!ready || !authenticated || !isBackendAuthenticated) {
      return;
    }

    let cancelled = false;

    const sendHeartbeat = async () => {
      try {
        const accessToken = await getAccessToken();
        if (!accessToken || cancelled) {
          return;
        }

        await client.post("/api/v1/presence/heartbeat", null, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
      } catch (error) {
        console.debug("[Presence] heartbeat failed", error);
      }
    };

    // Send immediately so new sessions appear online before the first interval elapses.
    void sendHeartbeat();
    const intervalId = window.setInterval(() => {
      void sendHeartbeat();
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [authenticated, getAccessToken, isBackendAuthenticated, ready]);
};
