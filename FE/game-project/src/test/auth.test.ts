import { describe, it, expect, vi, beforeEach, Mocked } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useAuth } from '../hooks/useAuth';
import { useUserStore } from '../store/useUserStore';
import axios from 'axios';

// 1. Axios 모킹
vi.mock('axios');
const mockedAxios = axios as Mocked<typeof axios>;

// 2. NextAuth 모킹
vi.mock('next-auth/react', () => ({
  useSession: vi.fn(),
  getSession: vi.fn(),
}));

describe('useAuth Hook with Axios Mocking', () => {
  const mockToken = 'test-token-123';
  const mockBackendData = { isNewUser: true };

  beforeEach(() => {
    vi.clearAllMocks();
    useUserStore.getState().clearUser();
  });

  it('should call axios.post with correct URL and Headers when authenticated', async () => {
    const { useSession } = await import('next-auth/react');

    (useSession as any).mockReturnValue({
      data: { accessToken: mockToken, user: { name: 'Test User' } },
      status: 'authenticated',
    });

    mockedAxios.post.mockResolvedValue({
      data: { success: true, data: mockBackendData },
    });

    renderHook(() => useAuth());

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/api/v1/auth/login',
        {},
        {
          headers: {
            'Authorization': `Bearer ${mockToken}`,
          },
        }
      );
    });

    expect(useUserStore.getState().isAuthenticated).toBe(true);
  });
});
