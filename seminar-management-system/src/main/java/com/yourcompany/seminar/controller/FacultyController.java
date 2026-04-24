package com.yourcompany.seminar.controller;

import com.yourcompany.seminar.model.Registration;
import com.yourcompany.seminar.model.Seminar;
import com.yourcompany.seminar.service.SeminarService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/faculty")
@PreAuthorize("hasRole('FACULTY')")
public class FacultyController {

    @Autowired
    private SeminarService seminarService;

    @PostMapping("/seminars")
    public ResponseEntity<Seminar> createSeminar(@RequestBody Seminar seminar) {
        return ResponseEntity.ok(seminarService.createSeminar(seminar));
    }

    @GetMapping("/seminars/{id}/registrations")
    public ResponseEntity<List<Registration>> getRegistrations(@PathVariable Long id) {
        return ResponseEntity.ok(seminarService.getRegistrationsForSeminar(id));
    }
    
    @DeleteMapping("/registrations/{id}")
    public ResponseEntity<Void> removeStudent(@PathVariable Long id) {
        seminarService.cancelRegistration(id);
        return ResponseEntity.ok().build();
    }
}
