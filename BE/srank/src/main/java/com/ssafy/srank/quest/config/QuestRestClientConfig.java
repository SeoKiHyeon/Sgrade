package com.ssafy.srank.quest.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class QuestRestClientConfig {

    /**
     * Gemini API RestClient 빈 등록.
     * OpenAI RestClient 에서 Gemini 로 교체됨.
     * Base URL: https://generativelanguage.googleapis.com
     * API Key는 쿼리 파라미터로 전달되므로 헤더 불필요.
     */
    @Bean
    public RestClient geminiRestClient(
            @Value("${gemini.base-url}") String baseUrl
    ) {
        return RestClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    // OpenAI RestClient - Gemini 전환으로 비활성화. 재활성화 시 주석 해제
//    @Bean
//    public RestClient openAiRestClient(
//            @Value("${openai.base-url}") String baseUrl,
//            @Value("${openai.api-key}") String apiKey
//    ) {
//        return RestClient.builder()
//                .baseUrl(baseUrl)
//                .defaultHeader("Authorization", "Bearer " + apiKey)
//                .defaultHeader("Content-Type", "application/json")
//                .build();
//    }
}
