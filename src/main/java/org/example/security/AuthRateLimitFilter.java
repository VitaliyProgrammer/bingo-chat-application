package org.example.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.configuration.metrics.service.ApplicationMetricsService;
import org.example.security.audit.SecurityAuditService;
import org.example.service.RedisService;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Slf4j
@Component
@RequiredArgsConstructor
public class AuthRateLimitFilter extends OncePerRequestFilter {

    private static final Map<String, RateLimitPolicy> POLICIES_BY_PATH = Map.of(
            "/auth/authentication", new RateLimitPolicy(5, Duration.ofSeconds(60)),
            "/auth/registration", new RateLimitPolicy(3, Duration.ofMinutes(10)),
            "/auth/demo", new RateLimitPolicy(5, Duration.ofMinutes(10)),
            "/auth/password/forgot", new RateLimitPolicy(3, Duration.ofMinutes(10)),
            "/auth/password/reset", new RateLimitPolicy(10, Duration.ofMinutes(10)));

    private final RedisService redisService;

    private final SecurityAuditService securityAuditService;

    private final ApplicationMetricsService metricsService;

    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {

        if (!HttpMethod.POST.matches(request.getMethod())) {
            return true;
        }

        return !POLICIES_BY_PATH.containsKey(request.getRequestURI());
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        String ip = request.getRemoteAddr();

        RateLimitPolicy policy = POLICIES_BY_PATH.get(path);

        String key = "ratelimit:auth:" + path + ":" + ip;

        if (!isAllowedFailOpen(key, policy.limit(), policy.window(), path)) {

            securityAuditService.rateLimitExceeded(ip, path);
            metricsService.incrementRateLimitExceeded(path);

            log.warn("Rate limit exceeded: ip={}, path={}", ip, path);
            sendTooManyRequestsResponse(response);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private boolean isAllowedFailOpen(String key, int limit, Duration window, String path) {

        try {
            return redisService.isAllowed(key, limit, window);
        } catch (DataAccessException exception) {

            log.warn("Redis unavailable, rate limit check skipped: path={}", path, exception);
            return true;
        }
    }

    private void sendTooManyRequestsResponse(HttpServletResponse response) throws IOException {
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write("{\"error\": \"Too many requests, try again later\"}");
    }

    private record RateLimitPolicy(int limit, Duration window) {
    }
}
