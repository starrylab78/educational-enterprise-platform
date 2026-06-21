package com.platform.gateway.filter;

import com.platform.gateway.security.JwtUtil;
import io.jsonwebtoken.Claims;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

@Component
@Slf4j
public class AuthenticationFilter extends AbstractGatewayFilterFactory<AuthenticationFilter.Config> {

    @Autowired
    private JwtUtil jwtUtil;

    // Paths that skip authentication entirely
    private static final List<String> PUBLIC_PATHS = List.of(
            "/api/auth/login",
            "/api/auth/register",
            "/api/auth/refresh",
            "/api/auth/forgot-password",
            "/api/auth/health",
            "/actuator"
    );

    // Path prefix -> allowed roles (all authenticated users allowed if not listed here)
    private static final Map<String, List<String>> ROLE_RESTRICTIONS = Map.of(
            "/api/users",            List.of("ADMIN"),
            "/api/technologies",     List.of("ADMIN"),
            "/api/reports",          List.of("ADMIN"),
            "/api/auth/trainers",    List.of("ADMIN"),
            "/api/auth/students",    List.of("ADMIN"),
            "/api/auth/users",       List.of("ADMIN"),
            "/api/modules",          List.of("ADMIN", "TRAINER"),
            "/api/analytics",        List.of("ADMIN", "TRAINER"),
            "/api/evaluations",      List.of("ADMIN", "EVALUATOR", "TRAINER"),
            "/api/rounds",           List.of("ADMIN", "EVALUATOR", "TRAINER")
    );

    public AuthenticationFilter() { super(Config.class); }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            String path = exchange.getRequest().getURI().getPath();

            // Skip auth for public paths
            if (isPublic(path)) return chain.filter(exchange);

            // Require Authorization header
            String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
            if (authHeader == null || !authHeader.startsWith("Bearer "))
                return deny(exchange, "Missing or invalid Authorization header", HttpStatus.UNAUTHORIZED);

            String token = authHeader.substring(7);
            if (!jwtUtil.isTokenValid(token))
                return deny(exchange, "Invalid or expired token", HttpStatus.UNAUTHORIZED);

            Claims claims = jwtUtil.extractAllClaims(token);
            String role   = claims.get("role", String.class);
            String email  = claims.getSubject();
            String userId = claims.get("userId", String.class);

            // Role-based path restriction
            for (Map.Entry<String, List<String>> entry : ROLE_RESTRICTIONS.entrySet()) {
                if (path.startsWith(entry.getKey())) {
                    if (!entry.getValue().contains(role)) {
                        log.warn("Access denied: role={} path={}", role, path);
                        return deny(exchange, "Access denied for role: " + role, HttpStatus.FORBIDDEN);
                    }
                    break;
                }
            }

            // Forward user info to downstream services
            ServerHttpRequest mutated = exchange.getRequest().mutate()
                    .header("X-Auth-User",   email)
                    .header("X-Auth-Role",   role)
                    .header("X-Auth-UserId", userId != null ? userId : "")
                    .build();

            return chain.filter(exchange.mutate().request(mutated).build());
        };
    }

    private boolean isPublic(String path) {
        return PUBLIC_PATHS.stream().anyMatch(path::startsWith);
    }

    private Mono<Void> deny(ServerWebExchange exchange, String msg, HttpStatus status) {
        log.error("Gateway denied [{}]: {}", status, msg);
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        return response.setComplete();
    }

    public static class Config {}
}
