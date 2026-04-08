import { describe, it, expect, beforeEach } from 'vitest';
import { useUserStore } from '../store/useUserStore';

describe('useUserStore guest login', () => {
  beforeEach(() => {
    useUserStore.getState().clearUser();
  });

  it('should set authenticated state on guest login', () => {
    useUserStore.getState().setAuth('', { isNewUser: false, nickname: '게스트' });
    expect(useUserStore.getState().isAuthenticated).toBe(true);
    expect(useUserStore.getState().nickname).toBe('게스트');
    expect(useUserStore.getState().isNewUser).toBe(false);
  });

  it('should clear state on logout', () => {
    useUserStore.getState().setAuth('', { isNewUser: false, nickname: '게스트' });
    useUserStore.getState().clearUser();
    expect(useUserStore.getState().isAuthenticated).toBe(false);
    expect(useUserStore.getState().nickname).toBeNull();
  });
});
