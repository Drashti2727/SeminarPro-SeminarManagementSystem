package com.yourcompany.seminar.dto;

import com.yourcompany.seminar.model.Seminar;
import lombok.Data;

@Data
public class SeminarResponse {
    private Seminar seminar;
    private int currentRegistrations;
    private int waitlistCount;
    
    public SeminarResponse(Seminar seminar, int currentRegistrations, int waitlistCount) {
        this.seminar = seminar;
        this.currentRegistrations = currentRegistrations;
        this.waitlistCount = waitlistCount;
    }
}
