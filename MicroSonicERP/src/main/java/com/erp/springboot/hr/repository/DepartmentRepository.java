package com.erp.springboot.hr.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.erp.springboot.hr.entity.Department;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, String> {

    @Query("SELECT DISTINCT d FROM Department d LEFT JOIN FETCH d.employees")
    List<Department> findAllWithEmployees();
    
    @Query("SELECT d FROM Department d LEFT JOIN FETCH d.employees WHERE d.deptCode = :deptCode")
    Optional<Department> findByIdWithEmployees(@Param("deptCode") String deptCode);
    
}