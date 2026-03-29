// src/lib/axios.ts
import axios, { AxiosInstance } from 'axios';

const axiosInstance: AxiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * [SKELETON DEMO] 토큰 갱신 / 401 인터셉터 제거.
 * 시연용이므로 실제 BE 호출 없이 동작.
 */
export function setTokenRefresher(_fn: (() => Promise<string | null>) | null) {
    // no-op for skeleton demo
}

export default axiosInstance;
