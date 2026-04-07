package com.ssafy.srank.auth.application.service;

import com.ssafy.srank.common.exception.BusinessException;
import com.ssafy.srank.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

/**
 * 카카오 OAuth API를 호출하는 클라이언트.
 * 인가코드로 액세스 토큰을 발급받고, 유저 정보를 조회한다.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class KakaoOAuthClient {

    private final WebClient webClient;

    @Value("${kakao.client-id}")
    private String clientId;

    @Value("${kakao.client-secret}")
    private String clientSecret;

    @Value("${kakao.redirect-uri}")
    private String redirectUri;

    private static final String TOKEN_URL = "https://kauth.kakao.com/oauth/token";
    private static final String USER_INFO_URL = "https://kapi.kakao.com/v2/user/me";

    /**
     * 인가코드로 카카오 액세스 토큰을 발급받는다.
     *
     * @param code 프론트에서 전달받은 카카오 인가코드
     * @return 카카오 액세스 토큰
     */
    public String getAccessToken(String code) {
        try {
            Map<?, ?> response = webClient.post()
                    .uri(TOKEN_URL)
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .body(BodyInserters.fromFormData("grant_type", "authorization_code")
                            .with("client_id", clientId)
                            .with("client_secret", clientSecret)
                            .with("redirect_uri", redirectUri)
                            .with("code", code))
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response == null || !response.containsKey("access_token")) {
                throw new BusinessException(ErrorCode.SOCIAL_LOGIN_FAILED);
            }

            return (String) response.get("access_token");

        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("[KakaoOAuthClient] 액세스 토큰 발급 실패: {}", e.getMessage());
            throw new BusinessException(ErrorCode.SOCIAL_LOGIN_FAILED);
        }
    }

    /**
     * 카카오 액세스 토큰으로 유저 정보를 조회한다.
     *
     * @param accessToken 카카오 액세스 토큰
     * @return KakaoUserInfo (kakaoId, email)
     */
    public KakaoUserInfo getUserInfo(String accessToken) {
        try {
            Map<?, ?> response = webClient.get()
                    .uri(USER_INFO_URL)
                    .header("Authorization", "Bearer " + accessToken)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response == null) {
                throw new BusinessException(ErrorCode.SOCIAL_LOGIN_FAILED);
            }

            // kakaoId는 항상 존재 (카카오 고유 식별자)
            Long kakaoId = Long.parseLong(response.get("id").toString());

            // 이메일은 동의 여부에 따라 null 가능
            String email = null;
            Map<?, ?> kakaoAccount = (Map<?, ?>) response.get("kakao_account");
            if (kakaoAccount != null && kakaoAccount.containsKey("email")) {
                email = (String) kakaoAccount.get("email");
            }

            return new KakaoUserInfo(kakaoId, email);

        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("[KakaoOAuthClient] 유저 정보 조회 실패: {}", e.getMessage());
            throw new BusinessException(ErrorCode.SOCIAL_LOGIN_FAILED);
        }
    }

    /**
     * 카카오 유저 정보를 담는 record.
     *
     * @param kakaoId 카카오 고유 식별자 (항상 존재)
     * @param email   카카오 계정 이메일 (동의하지 않으면 null)
     */
    public record KakaoUserInfo(Long kakaoId, String email) {}
}
