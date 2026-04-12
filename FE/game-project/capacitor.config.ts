import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ssafy.srank',
  appName: 'S급 개발자',
  webDir: 'out',
  server: {
    androidScheme: 'https',
    // 개발 시 실기기에서 로컬 BE 서버에 연결하려면 아래 url 주석 해제
    // url: 'http://192.168.30.163:3000',
    // cleartext: true,
  },
};

export default config;
