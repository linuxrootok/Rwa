package com.example.usermanagement.service;

import com.example.usermanagement.dto.PageResponse;
import com.example.usermanagement.model.User;
import com.example.usermanagement.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private static final Logger logger = LoggerFactory.getLogger(UserService.class);

    @Autowired
    private UserRepository userRepository;

    @Cacheable(value = "users", key = "#id")
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    @Cacheable(value = "users", key = "'all'")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Cacheable(value = "users", key = "#search + '_' + #page + '_' + #size + '_' + #sortBy + '_' + #sortDir")
    public PageResponse<User> searchUsers(String search, int page, int size, String sortBy, String sortDir) {
        long startTime = System.currentTimeMillis();
        
        // Validate and set defaults
        if (page < 0) page = 0;
        if (size <= 0) size = 10;
        if (size > 100) size = 100; // Max page size
        
        // Validate sort field
        String validSortBy = sortBy;
        if (sortBy == null || sortBy.isEmpty()) {
            validSortBy = "id";
        } else if (!isValidSortField(sortBy)) {
            validSortBy = "id";
        }
        
        // Validate sort direction
        Sort.Direction direction = Sort.Direction.ASC;
        if (sortDir != null && sortDir.equalsIgnoreCase("desc")) {
            direction = Sort.Direction.DESC;
        }
        
        // Create pageable
        Sort sort = Sort.by(direction, validSortBy);
        Pageable pageable = PageRequest.of(page, size, sort);
        
        // Perform search
        Page<User> userPage;
        if (search == null || search.trim().isEmpty()) {
            userPage = userRepository.findAll(pageable);
        } else {
            userPage = userRepository.searchUsers(search.trim(), pageable);
        }
        
        long queryTime = System.currentTimeMillis() - startTime;
        logger.info("User search completed: search='{}', page={}, size={}, results={}, time={}ms", 
            search, page, size, userPage.getTotalElements(), queryTime);
        
        if (queryTime > 1000) {
            logger.warn("SLOW QUERY: User search took {}ms (threshold: 1000ms)", queryTime);
        }
        
        return new PageResponse<>(
            userPage.getContent(),
            userPage.getNumber(),
            userPage.getSize(),
            userPage.getTotalElements()
        );
    }

    private boolean isValidSortField(String field) {
        return field.equals("id") || 
               field.equals("name") || 
               field.equals("email") || 
               field.equals("phone");
    }

    @CacheEvict(value = "users", allEntries = true)
    public User createUser(User user) {
        return userRepository.save(user);
    }

    @CacheEvict(value = "users", allEntries = true)
    public User updateUser(Long id, User userDetails) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
        user.setName(userDetails.getName());
        user.setEmail(userDetails.getEmail());
        user.setPhone(userDetails.getPhone());
        return userRepository.save(user);
    }

    @CacheEvict(value = "users", allEntries = true)
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
}

