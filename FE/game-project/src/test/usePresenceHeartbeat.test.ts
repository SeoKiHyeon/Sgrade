import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePrivy } from "@privy-io/react-auth";
import client from "@/lib/axios";
import { usePresenceHeartbeat } from "@/hooks/usePresenceHeartbeat";
import { useUserStore } from "@/store/useUserStore";

vi.mock("@/lib/axios", () => ({
  default: {
    post: vi.fn(),
  },
}));

vi.mock("@privy-io/react-auth", () => ({
  usePrivy: vi.fn(),
}));

describe("usePresenceHeartbeat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    useUserStore.setState({
      accessToken: null,
      isNewUser: false,
      isAuthenticated: true,
      nickname: null,
      level: 1,
      gold: 0,
      coin: 0,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("sends an immediate heartbeat and keeps sending every 30 seconds", async () => {
    const getAccessToken = vi.fn().mockResolvedValue("presence-token");
    vi.mocked(usePrivy).mockReturnValue({
      ready: true,
      authenticated: true,
      getAccessToken,
    } as never);
    vi.mocked(client.post).mockResolvedValue({ data: { success: true } } as never);

    renderHook(() => usePresenceHeartbeat());

    await act(async () => {
      await Promise.resolve();
    });

    expect(client.post).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(30_000);
      await Promise.resolve();
    });

    expect(client.post).toHaveBeenCalledTimes(2);
  });
});
