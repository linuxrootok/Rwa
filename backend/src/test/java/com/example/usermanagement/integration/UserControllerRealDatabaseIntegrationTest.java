package com.example.usermanagement.integration;

import com.example.usermanagement.model.User;
import com.example.usermanagement.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.junit4.SpringRunner;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.*;

/**
 * Integration tests using real MySQL and Redis services.
 * These tests require MySQL and Redis to be running (e.g., via GitHub Actions services or docker-compose).
 */
@RunWith(SpringRunner.class)
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("integration-test")
@TestPropertySource(locations = "classpath:application-integration-test.properties")
@Transactional
public class UserControllerRealDatabaseIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private User testUser;

    @Before
    public void setUp() {
        // Clear database before each test
        userRepository.deleteAll();
        
        // Create test user
        testUser = new User();
        testUser.setName("Integration Test User");
        testUser.setEmail("integration-test@example.com");
        testUser.setPhone("123-456-7890");
        testUser = userRepository.save(testUser);
    }

    @Test
    public void testGetAllUsers() throws Exception {
        mockMvc.perform(get("/api/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))));
    }

    @Test
    public void testGetUserById() throws Exception {
        mockMvc.perform(get("/api/users/" + testUser.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Integration Test User"))
                .andExpect(jsonPath("$.email").value("integration-test@example.com"));
    }

    @Test
    public void testCreateUser() throws Exception {
        User newUser = new User();
        newUser.setName("New Integration User");
        newUser.setEmail("new-integration@example.com");
        newUser.setPhone("999-999-9999");

        mockMvc.perform(post("/api/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newUser)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("New Integration User"))
                .andExpect(jsonPath("$.email").value("new-integration@example.com"));
    }

    @Test
    public void testUpdateUser() throws Exception {
        testUser.setName("Updated Integration User");
        testUser.setPhone("111-222-3333");

        mockMvc.perform(put("/api/users/" + testUser.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testUser)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Integration User"))
                .andExpect(jsonPath("$.phone").value("111-222-3333"));
    }

    @Test
    public void testDeleteUser() throws Exception {
        Long userId = testUser.getId();
        
        mockMvc.perform(delete("/api/users/" + userId))
                .andExpect(status().isNoContent());

        // Verify user is deleted
        mockMvc.perform(get("/api/users/" + userId))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testSearchUsers() throws Exception {
        // Create additional test users
        User user1 = new User();
        user1.setName("Alice Test");
        user1.setEmail("alice@example.com");
        user1.setPhone("111-111-1111");
        userRepository.save(user1);

        User user2 = new User();
        user2.setName("Bob Test");
        user2.setEmail("bob@example.com");
        user2.setPhone("222-222-2222");
        userRepository.save(user2);

        // Test search by name
        mockMvc.perform(get("/api/users")
                .param("search", "Test")
                .param("page", "0")
                .param("size", "10")
                .param("sortBy", "name")
                .param("sortDir", "asc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content", hasSize(greaterThanOrEqualTo(2))));
    }

    @Test
    public void testPagination() throws Exception {
        // Create multiple users
        for (int i = 0; i < 5; i++) {
            User user = new User();
            user.setName("User " + i);
            user.setEmail("user" + i + "@example.com");
            user.setPhone("000-000-000" + i);
            userRepository.save(user);
        }

        // Test first page
        mockMvc.perform(get("/api/users")
                .param("page", "0")
                .param("size", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content", hasSize(lessThanOrEqualTo(2))))
                .andExpect(jsonPath("$.totalElements", greaterThanOrEqualTo(5)))
                .andExpect(jsonPath("$.totalPages", greaterThanOrEqualTo(3)));
    }
}

