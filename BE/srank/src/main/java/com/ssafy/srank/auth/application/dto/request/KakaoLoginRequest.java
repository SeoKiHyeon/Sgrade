package com.ssafy.srank.auth.application.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 카카오 로그인 요청 DTO.
 * 프론트에서 카카오 인가코드를 전달한다.
 */
@Getter
@NoArgsConstructor
public class KakaoLoginRequest {

    @NotBlank(message = "카카오 인가코드는 필수입니다.")
    private String code;
}
