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
@RequestMapping("/api/student")
@PreAuthorize("hasRole('STUDENT')")
public class StudentController {

    @Autowired
    private SeminarService seminarService;

    @GetMapping("/seminars")
    public ResponseEntity<List<Seminar>> getAllSeminars() {
        return ResponseEntity.ok(seminarService.getAllSeminars());
    }

    @PostMapping("/seminars/{id}/register")
    public ResponseEntity<Registration> register(@PathVariable Long id, @RequestParam Long studentId) {
        return ResponseEntity.ok(seminarService.registerStudent(id, studentId));
    }
}
