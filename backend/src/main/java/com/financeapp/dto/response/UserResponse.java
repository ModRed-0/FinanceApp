package com.financeapp.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String currency;
    private String avatarUrl;
    private String role;
    private LocalDateTime createdAt;
}
