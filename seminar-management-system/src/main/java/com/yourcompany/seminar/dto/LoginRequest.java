package com.yourcompany.seminar.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private String password;
    private String role; // Optional, for validation
}
