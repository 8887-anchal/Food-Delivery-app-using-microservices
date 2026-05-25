package com.foodDelivery.foodDelivery_Auth.dto;
import jakarta.validation.constraints.*;
import lombok.*;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AuthRequest {
    @NotBlank @Email
    private String email;

    @NotBlank
    private String password;

    private String role; // optional, used during registration only
    private String name;
    private String phone;
    private String address;
    private List<String> addresses;
}