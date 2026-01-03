package com.example.usermanagement.util;

import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.springframework.test.context.junit4.SpringRunner;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.Assert.*;

@RunWith(SpringRunner.class)
public class JwtTokenProviderTest {

    private JwtTokenProvider tokenProvider;

    @Before
    public void setUp() {
        tokenProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(tokenProvider, "jwtSecret", "test-secret-key-for-testing-only");
        ReflectionTestUtils.setField(tokenProvider, "jwtExpirationInMs", 86400000L);
    }

    @Test
    public void testGenerateToken() {
        String token = tokenProvider.generateToken("test@example.com", 1L);
        
        assertNotNull(token);
        assertFalse(token.isEmpty());
    }

    @Test
    public void testGetEmailFromToken() {
        String token = tokenProvider.generateToken("test@example.com", 1L);
        String email = tokenProvider.getEmailFromToken(token);
        
        assertEquals("test@example.com", email);
    }

    @Test
    public void testGetUserIdFromToken() {
        String token = tokenProvider.generateToken("test@example.com", 1L);
        Long userId = tokenProvider.getUserIdFromToken(token);
        
        assertEquals(Long.valueOf(1L), userId);
    }

    @Test
    public void testValidateToken() {
        String token = tokenProvider.generateToken("test@example.com", 1L);
        
        assertTrue(tokenProvider.validateToken(token));
    }

    @Test
    public void testValidateInvalidToken() {
        assertFalse(tokenProvider.validateToken("invalid-token"));
    }
}


