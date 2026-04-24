package com.yourcompany.seminar.dto;

import com.yourcompany.seminar.model.Role;
import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private Role role;
}
