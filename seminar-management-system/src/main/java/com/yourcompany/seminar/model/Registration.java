package com.yourcompany.seminar.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "registrations")
public class Registration {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long seminarId;
    private Long studentId;
    private String studentName;
    private String studentEmail;

    @Enumerated(EnumType.STRING)
    private RegistrationStatus status;

    private LocalDateTime timestamp;
}
