package com.ssafy.srank.auth.presentation.controller;

import com.ssafy.srank.auth.application.dto.request.GuestLoginRequest;
import com.ssafy.srank.auth.application.dto.request.KakaoLoginRequest;
import com.ssafy.srank.auth.application.dto.response.LoginResponse;
import com.ssafy.srank.auth.application.service.AuthService;
import com.ssafy.srank.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * 카카오 로그인 / 회원가입
     * 프론트에서 카카오 인가코드(code)를 전달하면 로그인 또는 회원가입 후 JWT를 반환한다.
     */
    @PostMapping("/kakao")
    public ResponseEntity<ApiResponse<LoginResponse>> kakaoLogin(
            @Valid @RequestBody KakaoLoginRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success(authService.kakaoLogin(request)));
    }

    /**
     * 게스트 로그인 / 게스트 계정 생성
     * 프론트 localStorage의 deviceId를 전달하면 게스트 로그인 또는 계정 생성 후 JWT를 반환한다.
     * deviceId가 다르면 기존 게스트 계정에 접근 불가하며 새 계정이 생성된다.
     */
    @PostMapping("/guest")
    public ResponseEntity<ApiResponse<LoginResponse>> guestLogin(
            @Valid @RequestBody GuestLoginRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success(authService.guestLogin(request)));
    }
}
