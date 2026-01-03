package com.example.usermanagement.config;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.context.annotation.Profile;

import javax.servlet.Filter;

@TestConfiguration
@Profile("test")
public class TestSecurityConfig {

    @Bean
    @Primary
    public Filter testJwtAuthenticationFilter() {
        // Return a no-op filter for testing
        return (request, response, chain) -> chain.doFilter(request, response);
    }
}


