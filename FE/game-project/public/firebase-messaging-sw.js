importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

// 환경변수는 Service Worker에서 직접 사용 불가 → 값을 직접 입력
firebase.initializeApp({
  apiKey: "AIzaSyCZWXQnvNkEFM_KAigSOCUSyyv-LGx0t7A",
  authDomain: "srank-5cd58.firebaseapp.com",
  projectId: "srank-5cd58",
  storageBucket: "srank-5cd58.firebasestorage.app",
  messagingSenderId: "79643452465",
  appId: "1:79643452465:web:67dd7763e2850b7096a110",
});

const messaging = firebase.messaging();

// 백그라운드 메시지 수신 (탭이 닫혀있거나 다른 탭이 활성화된 상태)
messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification ?? {};

  self.registration.showNotification(title ?? "알림", {
    body: body ?? "",
    icon: "/assets/icons/icon-192.webp",
  });
});
