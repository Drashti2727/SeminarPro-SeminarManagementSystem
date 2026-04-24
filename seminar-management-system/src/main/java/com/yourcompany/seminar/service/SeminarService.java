package com.yourcompany.seminar.service;

import com.yourcompany.seminar.model.Registration;
import com.yourcompany.seminar.model.RegistrationStatus;
import com.yourcompany.seminar.model.Seminar;
import com.yourcompany.seminar.model.User;
import com.yourcompany.seminar.repository.RegistrationRepository;
import com.yourcompany.seminar.repository.SeminarRepository;
import com.yourcompany.seminar.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SeminarService {

    @Autowired
    private SeminarRepository seminarRepository;

    @Autowired
    private RegistrationRepository registrationRepository;
    
    @Autowired
    private UserRepository userRepository;

    public List<Seminar> getAllSeminars() {
        return seminarRepository.findAll();
    }

    public Seminar createSeminar(Seminar seminar) {
        return seminarRepository.save(seminar);
    }
    
    public void deleteSeminar(Long id) {
        // Also delete registrations
        List<Registration> regs = registrationRepository.findBySeminarId(id);
        registrationRepository.deleteAll(regs);
        seminarRepository.deleteById(id);
    }

    @Transactional
    public Registration registerStudent(Long seminarId, Long studentId) {
        Seminar seminar = seminarRepository.findById(seminarId)
                .orElseThrow(() -> new RuntimeException("Seminar not found"));
        
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        long confirmedCount = registrationRepository.countBySeminarIdAndStatus(seminarId, RegistrationStatus.CONFIRMED);
        
        Registration registration = new Registration();
        registration.setSeminarId(seminarId);
        registration.setStudentId(studentId);
        registration.setStudentName(student.getName());
        registration.setStudentEmail(student.getEmail());
        registration.setTimestamp(LocalDateTime.now());

        if (confirmedCount < seminar.getCapacity()) {
            registration.setStatus(RegistrationStatus.CONFIRMED);
            // Send email logic here (mock)
            System.out.println("Email sent to " + student.getEmail() + ": Registration Confirmed");
        } else {
            registration.setStatus(RegistrationStatus.WAITING);
            // Send email logic here (mock)
            System.out.println("Email sent to " + student.getEmail() + ": Added to Waitlist");
        }

        return registrationRepository.save(registration);
    }
    
    @Transactional
    public void cancelRegistration(Long registrationId) {
        Registration reg = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found"));
        
        registrationRepository.delete(reg);
        
        if (reg.getStatus() == RegistrationStatus.CONFIRMED) {
            // Promote next waitlisted student
            List<Registration> waitlist = registrationRepository.findBySeminarId(reg.getSeminarId());
            // Filter for WAITING and sort by timestamp
            waitlist.stream()
                .filter(r -> r.getStatus() == RegistrationStatus.WAITING)
                .sorted((a, b) -> a.getTimestamp().compareTo(b.getTimestamp()))
                .findFirst()
                .ifPresent(next -> {
                    next.setStatus(RegistrationStatus.CONFIRMED);
                    registrationRepository.save(next);
                    System.out.println("Email sent to " + next.getStudentEmail() + ": You have been promoted from waitlist!");
                });
        }
    }
    
    public List<Registration> getRegistrationsForSeminar(Long seminarId) {
        return registrationRepository.findBySeminarId(seminarId);
    }
}
