package com.ssafy.srank.auth.application.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 로그인/회원가입 응답 DTO.
 * JWT 토큰과 신규 유저 여부를 반환한다.
 */
@Getter
@AllArgsConstructor
public class LoginResponse {

    // 발급된 JWT accessToken
    private String accessToken;

    // 발급된 JWT refreshToken
    private String refreshToken;

    // 신규 유저 여부 (true: 회원가입, false: 기존 로그인)
    @JsonProperty("isNewUser")
    private boolean isNewUser;
}
