package com.order_service.foodDelivery_O;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableGlobalMethodSecurity; // 👈 Changed import

@SpringBootApplication(exclude = {UserDetailsServiceAutoConfiguration.class})
@EnableGlobalMethodSecurity(prePostEnabled = true) // 👈 Changed annotation to support @PreAuthorize
public class FoodDeliveryOApplication {
    public static void main(String[] args) {
        SpringApplication.run(FoodDeliveryOApplication.class, args);
    }
}