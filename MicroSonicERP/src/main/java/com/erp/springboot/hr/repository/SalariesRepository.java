package com.erp.springboot.hr.repository;

import com.erp.springboot.hr.entity.Salaries;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SalariesRepository extends JpaRepository<Salaries, String> {
	List<Salaries> findByStatus(String status);
	
	Optional<Salaries> findFirstByEmpIdOrderBySalaryPaymentDateDesc(String empId);
}