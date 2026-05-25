package com.order_service.foodDelivery_O.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod; 
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Autowired
    private JwtAuthFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // 1. Permit Infrastructure Endpoints
                .requestMatchers("/actuator/**", "/eureka/**", "/error").permitAll() 
                
                // 2. Allow USER & ADMIN to place orders, cancel owned orders, and fetch only their own orders
                .requestMatchers(HttpMethod.POST, "/api/orders").hasAnyAuthority("USER", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/orders/*/cancel").hasAnyAuthority("USER", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/orders/my-orders").hasAnyAuthority("USER", "ADMIN")
                
                // 3. Catch-all fallback for ADMIN-only administrative paths
                .requestMatchers(HttpMethod.GET, "/api/orders").hasAnyAuthority("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/orders/*").hasAnyAuthority("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/orders/*/status").hasAnyAuthority("ADMIN")
                .requestMatchers("/api/orders/**", "/api/admin/audits/**").hasAnyAuthority("ADMIN")
                
                .anyRequest().authenticated()
            ) 
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}