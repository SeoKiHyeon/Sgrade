package com.ssafy.srank.auth.application.service;

import com.ssafy.srank.auth.application.dto.request.GuestLoginRequest;
import com.ssafy.srank.auth.application.dto.request.KakaoLoginRequest;
import com.ssafy.srank.auth.application.dto.response.LoginResponse;

public interface AuthService {

    // 카카오 인가코드로 로그인 또는 회원가입 처리
    LoginResponse kakaoLogin(KakaoLoginRequest request);

    // deviceId로 게스트 로그인 또는 게스트 계정 생성 처리
    LoginResponse guestLogin(GuestLoginRequest request);
}
