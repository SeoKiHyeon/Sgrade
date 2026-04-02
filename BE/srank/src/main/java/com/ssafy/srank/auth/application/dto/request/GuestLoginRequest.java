package com.ssafy.srank.auth.application.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 게스트 로그인 요청 DTO.
 * 프론트 localStorage에 저장된 deviceId를 전달한다.
 * deviceId가 다르면 기존 게스트 계정으로 로그인 불가.
 */
@Getter
@NoArgsConstructor
public class GuestLoginRequest {

    @NotBlank(message = "deviceId는 필수입니다.")
    private String deviceId;
}
