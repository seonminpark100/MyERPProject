package com.erp.springboot.hr.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.erp.springboot.hr.entity.TaxBracket;

@Repository
public interface TaxBracketRepository extends JpaRepository<TaxBracket, Long> {

    // 주어진 연봉이 포함되는 세율 구간을 찾는 쿼리
	 @Query("SELECT tb FROM TaxBracket tb WHERE :annualSalary >= tb.minAnnualSalary AND (:annualSalary <= tb.maxAnnualSalary OR tb.maxAnnualSalary IS NULL)")
	 Optional<TaxBracket> findBracketByAnnualSalary(@Param("annualSalary") long annualSalary);
}
