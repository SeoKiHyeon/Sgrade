/**
 * 플랫폼별 디바이스 ID 반환
 * - Capacitor (iOS/Android): @capacitor/device의 실제 하드웨어 ID
 * - Electron: preload에서 노출한 window.electronAPI.getDeviceId()
 * - Web/fallback: localStorage UUID
 */
export async function getDeviceId(): Promise<string> {
  // Capacitor
  if (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform?.()) {
    try {
      const { Device } = await import('@capacitor/device');
      const info = await Device.getId();
      return 'cap-' + info.identifier;
    } catch {
      // fallback
    }
  }

  // Electron
  if (typeof window !== 'undefined' && (window as any).electronAPI?.getDeviceId) {
    try {
      const id = await (window as any).electronAPI.getDeviceId();
      if (id) return 'elec-' + id;
    } catch {
      // fallback
    }
  }

  // Web fallback: localStorage UUID
  let id = localStorage.getItem('guest-uuid');
  if (!id) {
    id = 'guest-' + crypto.randomUUID();
    localStorage.setItem('guest-uuid', id);
  }
  return id;
}
