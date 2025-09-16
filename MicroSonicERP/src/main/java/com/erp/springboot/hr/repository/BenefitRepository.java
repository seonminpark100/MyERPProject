package com.erp.springboot.hr.repository;

import java.util.List;

import org.apache.ibatis.annotations.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.erp.springboot.hr.entity.Benefit;

@Repository
public interface BenefitRepository extends JpaRepository<Benefit, Long> {

    /*특정 사원의 모든 복리후생 신청 내역을 신청일자 최신순으로 조회합니다.
      @param empId 사원 ID
      @return 해당 사원의 복리후생 내역 리스트*/
    List<Benefit> findByEmployee_EmpIdOrderByRequestDateDesc(String empId);

    /*특정 상태(예: 'PENDING')의 모든 복리후생 신청 내역을 신청일자 오래된 순으로 조회합니다.
      @param status 조회할 상태 (e.g., "PENDING", "APPROVED")
      @return 해당 상태의 복리후생 내역 리스트*/
    List<Benefit> findByApprover_EmpIdAndStatusOrderByRequestDateAsc(String approverId, String status);
    
    // 특정 사원의, 아직 급여에 반영되지 않은, 'APPROVED' 상태의 모든 복리후생 내역을 찾음
    @Query("SELECT b FROM Benefit b JOIN FETCH b.benefitType WHERE b.employee.empId = :empId AND b.status = :status AND b.salary IS NULL")
    List<Benefit> findByEmployee_EmpIdAndStatusAndSalaryIsNull(@Param("empId") String empId, @Param("status") String status);
    
    // ⭐ 추가할 메서드: salaryCode로 복리후생 내역을 조회
    List<Benefit> findBySalary_SalaryCode(String salaryCode);
}