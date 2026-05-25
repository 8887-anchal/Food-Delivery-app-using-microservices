package com.foodDelivery.foodDelivery_Auth.repository;
import org.springframework.data.jpa.repository.JpaRepository;

import com.foodDelivery.foodDelivery_Auth.model.User;

import java.util.Optional;
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}
