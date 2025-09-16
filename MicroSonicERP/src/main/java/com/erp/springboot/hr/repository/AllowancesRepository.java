package com.erp.springboot.hr.repository;

import com.erp.springboot.hr.entity.Allowances;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AllowancesRepository extends JpaRepository<Allowances, String> {

	 List<Allowances> findBySalary_SalaryCode(String salaryCode);
	 
	 void deleteBySalary_SalaryCode(String salaryCode);
	    
}