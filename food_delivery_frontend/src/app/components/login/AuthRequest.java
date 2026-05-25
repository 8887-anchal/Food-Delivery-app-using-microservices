package com.foodDelivery.foodDelivery_Auth.dto;

import jakarta.validation.constraints.NotBlank;

public class AuthRequest {

    @NotBlank
    private String email;

    @NotBlank
    private String password;

    private String name;
    private String phone;
    private String address;
    private String role;

    public String getEmail()    { return email; }
    public String getPassword() { return password; }
    public String getName()     { return name; }
    public String getPhone()    { return phone; }
    public String getAddress()  { return address; }
    public String getRole()     { return role; }

    public void setEmail(String email)       { this.email = email; }
    public void setPassword(String password) { this.password = password; }
    public void setName(String name)         { this.name = name; }
    public void setPhone(String phone)       { this.phone = phone; }
    public void setAddress(String address)   { this.address = address; }
    public void setRole(String role)         { this.role = role; }
}
