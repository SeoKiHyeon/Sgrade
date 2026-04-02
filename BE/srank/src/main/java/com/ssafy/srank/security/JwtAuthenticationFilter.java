package com.ssafy.srank.security;

import com.ssafy.srank.common.exception.BusinessException;
import com.ssafy.srank.common.metrics.AuthMetrics;
import com.ssafy.srank.common.metrics.MetricTagValues;
import com.ssafy.srank.user.domain.entity.User;
import com.ssafy.srank.user.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerExceptionResolver;

import java.io.IOException;
import java.util.Collections;

/**
 * 매 요청마다 Authorization 헤더에서 JWT를 추출하고 검증하는 필터.
 * 검증 성공 시 SecurityContext 에 인증 정보를 설정한다.
 * PrivyAuthenticationFilter 를 대체한다.
 */
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;
    private final HandlerExceptionResolver handlerExceptionResolver;
    private final AuthMetrics authMetrics;

    // 인증이 필요 없는 URI는 필터를 건너뛴다.
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        return uri.equals("/api/v1/auth/kakao")
                || uri.equals("/api/v1/auth/guest")
                || uri.equals("/api/v1/synthesis/verification")
                || uri.equals("/api/v1/gacha/verifications")
                || uri.equals("/error")
                || uri.startsWith("/v3/api-docs")
                || uri.startsWith("/swagger-ui")
                || uri.equals("/swagger-ui.html")
                || uri.startsWith("/actuator");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        long startNanos = System.nanoTime();
        String result = MetricTagValues.RESULT_SUCCESS;
        String errorCode = MetricTagValues.ERROR_CODE_NONE;

        try {
            // Authorization 헤더에서 Bearer 토큰 추출
            String token = resolveToken(request);

            if (!StringUtils.hasText(token)) {
                throw new BusinessException(com.ssafy.srank.common.exception.ErrorCode.UNAUTHORIZED);
            }

            // JWT 서명/만료 검증
            jwtTokenProvider.validateToken(token);

            // 토큰에서 userId 추출 후 DB 조회
            Long userId = jwtTokenProvider.getUserId(token);
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new BusinessException(com.ssafy.srank.common.exception.ErrorCode.USER_NOT_FOUND));

            // 탈퇴 유저 차단
            if (user.isWithdrawn()) {
                throw new BusinessException(com.ssafy.srank.common.exception.ErrorCode.WITHDRAWN_USER);
            }

            // SecurityContext 에 인증 정보 설정 (provider를 identifier로 활용)
            CurrentUserPrincipal principal = new CurrentUserPrincipal(user.getUserId(), user.getProvider());
            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    principal, null, Collections.emptyList()
            );
            SecurityContextHolder.getContext().setAuthentication(authentication);

            filterChain.doFilter(request, response);

        } catch (BusinessException e) {
            result = MetricTagValues.RESULT_FAILURE;
            errorCode = e.getErrorCode().getCode();
            SecurityContextHolder.clearContext();
            handlerExceptionResolver.resolveException(request, response, null, e);
            return; // 응답 커밋 후 필터 체인 진행 방지
        } catch (ServletException | IOException | RuntimeException e) {
            result = MetricTagValues.RESULT_ERROR;
            errorCode = MetricTagValues.ERROR_CODE_INTERNAL;
            throw e;
        } finally {
            authMetrics.recordFilter(System.nanoTime() - startNanos, result, errorCode);
        }
    }

    /**
     * Authorization 헤더에서 "Bearer " 접두사를 제거하고 토큰을 반환한다.
     */
    private String resolveToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
