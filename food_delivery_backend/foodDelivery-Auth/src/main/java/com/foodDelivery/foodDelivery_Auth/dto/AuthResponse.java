package com.foodDelivery.foodDelivery_Auth.dto;
import lombok.*;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private Long id;
    private String token;
    private String email;
    private String role;
    private String name;
    private String phone;
    private String address;
    private List<String> addresses;
}
