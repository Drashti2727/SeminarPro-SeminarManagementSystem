package com.yourcompany.seminar.repository;

import com.yourcompany.seminar.model.Seminar;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SeminarRepository extends JpaRepository<Seminar, Long> {
    List<Seminar> findByFacultyId(Long facultyId);
}
