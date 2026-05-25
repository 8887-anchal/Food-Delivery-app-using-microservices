package com.foodDelivery.foodDelivery_Auth.controller;

import com.foodDelivery.foodDelivery_Auth.model.User;
import com.foodDelivery.foodDelivery_Auth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class UserController {

    private final UserRepository userRepository;

    @Autowired
    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/api/users/{id}")
    public User getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    @PutMapping("/api/users/{id}")
    public User updateUser(@PathVariable Long id, @RequestBody User updatedUser) {
        User existing = userRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (updatedUser.getName() != null) {
            existing.setName(updatedUser.getName());
        }
        if (updatedUser.getPhone() != null) {
            existing.setPhone(updatedUser.getPhone());
        }
        if (updatedUser.getAddress() != null) {
            existing.setAddress(updatedUser.getAddress());
        }
        if (updatedUser.getAddresses() != null) {
            existing.setAddresses(updatedUser.getAddresses());
            if (!updatedUser.getAddresses().isEmpty()) {
                existing.setAddress(updatedUser.getAddresses().get(0));
            }
        }

        return userRepository.save(existing);
    }
}
