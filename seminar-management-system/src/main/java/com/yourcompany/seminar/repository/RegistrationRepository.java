package com.yourcompany.seminar.repository;

import com.yourcompany.seminar.model.Registration;
import com.yourcompany.seminar.model.RegistrationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {
    List<Registration> findBySeminarId(Long seminarId);
    List<Registration> findByStudentId(Long studentId);
    long countBySeminarIdAndStatus(Long seminarId, RegistrationStatus status);
}
