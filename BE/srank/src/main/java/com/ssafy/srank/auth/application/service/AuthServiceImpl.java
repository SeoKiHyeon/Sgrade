package com.ssafy.srank.auth.application.service;

import com.ssafy.srank.auth.application.dto.request.GuestLoginRequest;
import com.ssafy.srank.auth.application.dto.request.KakaoLoginRequest;
import com.ssafy.srank.auth.application.dto.response.LoginResponse;
import com.ssafy.srank.auth.application.service.KakaoOAuthClient.KakaoUserInfo;
import com.ssafy.srank.common.exception.BusinessException;
import com.ssafy.srank.common.exception.ErrorCode;
import com.ssafy.srank.common.metrics.AuthMetrics;
import com.ssafy.srank.common.metrics.BusinessExceptionMetrics;
import com.ssafy.srank.common.metrics.MetricTagValues;
import com.ssafy.srank.desk.application.service.DeskService;
import com.ssafy.srank.log.application.command.AuthLogCommand;
import com.ssafy.srank.log.application.facade.AuthLogFacade;
import com.ssafy.srank.log.domain.enums.AuthLogEventType;
import com.ssafy.srank.log.domain.enums.GoldLogReason;
import com.ssafy.srank.rabbitmq.log.message.GoldLogMessage;
import com.ssafy.srank.rabbitmq.log.message.UserAuthMessage;
import com.ssafy.srank.rabbitmq.log.producer.GoldLogProducer;
import com.ssafy.srank.rabbitmq.log.producer.UserAuthLogProducer;
import com.ssafy.srank.ranking.application.event.UserCardsChangedEvent;
import com.ssafy.srank.security.JwtTokenProvider;
import com.ssafy.srank.user.domain.entity.User;
import com.ssafy.srank.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private static final long SIGNUP_BONUS_GOLD = 500_000L;

    private final KakaoOAuthClient kakaoOAuthClient;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;
    private final DeskService deskService;
    private final AuthLogFacade authLogFacade;
    private final AuthMetrics authMetrics;
    private final BusinessExceptionMetrics businessExceptionMetrics;
    private final ApplicationEventPublisher eventPublisher;
    private final UserAuthLogProducer producer;
    private final GoldLogProducer goldProducer;

    /**
     * 카카오 인가코드로 로그인 또는 회원가입을 처리한다.
     * 1. 인가코드 → 카카오 액세스 토큰 발급
     * 2. 카카오 유저 정보 조회 (kakaoId, email)
     * 3. kakaoId로 DB 조회 → 기존 유저면 로그인, 없으면 회원가입
     * 4. JWT 발급 후 반환
     */
    @Override
    @Transactional
    public LoginResponse kakaoLogin(KakaoLoginRequest request) {
        long startNanos = System.nanoTime();
        String loginType = "kakao_existing";
        String result = MetricTagValues.RESULT_SUCCESS;
        String errorCode = MetricTagValues.ERROR_CODE_NONE;

        try {
            // 카카오 API 호출: 인가코드 → 액세스 토큰 → 유저 정보
            String kakaoAccessToken = kakaoOAuthClient.getAccessToken(request.getCode());
            KakaoUserInfo userInfo = kakaoOAuthClient.getUserInfo(kakaoAccessToken);

            Optional<User> existingUser = userRepository.findByKakaoId(userInfo.kakaoId());

            if (existingUser.isPresent()) {
                // 기존 유저: 로그인 처리
                User user = existingUser.get();
                ensureActive(user);

                LocalDateTime now = LocalDateTime.now();

                // DB 로그: 로그인 이벤트 기록
                authLogFacade.recordLogin(new AuthLogCommand(user.getUserId(), AuthLogEventType.LOGIN, now));

                // RabbitMQ: 로그인 메시지 발행
                producer.sendUserMessage(new UserAuthMessage(user.getUserId(), AuthLogEventType.LOGIN, now));

                String accessToken = jwtTokenProvider.createAccessToken(user.getUserId());
                String refreshToken = jwtTokenProvider.createRefreshToken(user.getUserId());
                return new LoginResponse(accessToken, refreshToken, false);
            }

            // 신규 유저: 회원가입 처리
            loginType = "kakao_signup";

            User savedUser = userRepository.save(User.builder()
                    .kakaoId(userInfo.kakaoId())
                    .email(userInfo.email())
                    .provider("KAKAO")
                    .gold(SIGNUP_BONUS_GOLD)
                    .level(0)
                    .build());

            LocalDateTime now = LocalDateTime.now();

            // 기본 책상 해금
            deskService.unlockDesk(savedUser.getUserId(), 1L);

            // DB 로그: 회원가입 이벤트 기록
            authLogFacade.recordSignup(new AuthLogCommand(savedUser.getUserId(), AuthLogEventType.SIGNUP, now));

            // RabbitMQ: 가입 보너스 골드 로그 발행
            goldProducer.sendGoldLogMessage(new GoldLogMessage(
                    savedUser.getUserId(), SIGNUP_BONUS_GOLD, savedUser.getGold(), GoldLogReason.SIGNUP_BONUS, now
            ));

            // 랭킹 갱신 이벤트 발행
            eventPublisher.publishEvent(new UserCardsChangedEvent(savedUser.getUserId()));

            String accessToken = jwtTokenProvider.createAccessToken(savedUser.getUserId());
            String refreshToken = jwtTokenProvider.createRefreshToken(savedUser.getUserId());
            return new LoginResponse(accessToken, refreshToken, true);

        } catch (BusinessException e) {
            result = MetricTagValues.RESULT_FAILURE;
            errorCode = e.getErrorCode().getCode();
            businessExceptionMetrics.record("auth.kakao_login", e);
            throw e;
        } catch (RuntimeException e) {
            result = MetricTagValues.RESULT_ERROR;
            errorCode = MetricTagValues.ERROR_CODE_INTERNAL;
            throw e;
        } finally {
            // 메트릭: 카카오 로그인 결과 기록
            authMetrics.recordLogin(System.nanoTime() - startNanos, loginType, result, errorCode);
        }
    }

    /**
     * deviceId로 게스트 로그인 또는 게스트 계정 생성을 처리한다.
     * 1. deviceId로 DB 조회
     * 2. 있으면 로그인, 없으면 게스트 계정 생성
     * 3. JWT 발급 후 반환
     *
     * 주의: localStorage 삭제 또는 기기 변경 시 deviceId가 달라져
     *       기존 게스트 계정에 접근 불가하며 새 계정이 생성된다.
     */
    @Override
    @Transactional
    public LoginResponse guestLogin(GuestLoginRequest request) {
        long startNanos = System.nanoTime();
        String loginType = "guest_existing";
        String result = MetricTagValues.RESULT_SUCCESS;
        String errorCode = MetricTagValues.ERROR_CODE_NONE;

        try {
            Optional<User> existingUser = userRepository.findByDeviceId(request.getDeviceId());

            if (existingUser.isPresent()) {
                // 기존 게스트 유저: 로그인 처리
                User user = existingUser.get();
                ensureActive(user);

                LocalDateTime now = LocalDateTime.now();

                // DB 로그: 로그인 이벤트 기록
                authLogFacade.recordLogin(new AuthLogCommand(user.getUserId(), AuthLogEventType.LOGIN, now));

                // RabbitMQ: 로그인 메시지 발행
                producer.sendUserMessage(new UserAuthMessage(user.getUserId(), AuthLogEventType.LOGIN, now));

                String accessToken = jwtTokenProvider.createAccessToken(user.getUserId());
                String refreshToken = jwtTokenProvider.createRefreshToken(user.getUserId());
                return new LoginResponse(accessToken, refreshToken, false);
            }

            // 신규 게스트: 계정 생성 처리
            loginType = "guest_signup";

            User savedUser = userRepository.save(User.builder()
                    .deviceId(request.getDeviceId())
                    .provider("GUEST")
                    .gold(SIGNUP_BONUS_GOLD)
                    .level(0)
                    .build());

            LocalDateTime now = LocalDateTime.now();

            // 기본 책상 해금
            deskService.unlockDesk(savedUser.getUserId(), 1L);

            // DB 로그: 회원가입 이벤트 기록 (게스트 신규 생성도 SIGNUP으로 기록)
            authLogFacade.recordSignup(new AuthLogCommand(savedUser.getUserId(), AuthLogEventType.SIGNUP, now));

            // RabbitMQ: 가입 보너스 골드 로그 발행
            goldProducer.sendGoldLogMessage(new GoldLogMessage(
                    savedUser.getUserId(), SIGNUP_BONUS_GOLD, savedUser.getGold(), GoldLogReason.SIGNUP_BONUS, now
            ));

            // 랭킹 갱신 이벤트 발행
            eventPublisher.publishEvent(new UserCardsChangedEvent(savedUser.getUserId()));

            String accessToken = jwtTokenProvider.createAccessToken(savedUser.getUserId());
            String refreshToken = jwtTokenProvider.createRefreshToken(savedUser.getUserId());
            return new LoginResponse(accessToken, refreshToken, true);

        } catch (BusinessException e) {
            result = MetricTagValues.RESULT_FAILURE;
            errorCode = e.getErrorCode().getCode();
            businessExceptionMetrics.record("auth.guest_login", e);
            throw e;
        } catch (RuntimeException e) {
            result = MetricTagValues.RESULT_ERROR;
            errorCode = MetricTagValues.ERROR_CODE_INTERNAL;
            throw e;
        } finally {
            // 메트릭: 게스트 로그인 결과 기록
            authMetrics.recordLogin(System.nanoTime() - startNanos, loginType, result, errorCode);
        }
    }

    // 탈퇴 유저 접근 차단
    private void ensureActive(User user) {
        if (user.isWithdrawn()) {
            throw new BusinessException(ErrorCode.WITHDRAWN_USER);
        }
    }
}
