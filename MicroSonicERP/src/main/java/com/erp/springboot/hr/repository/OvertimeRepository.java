package com.erp.springboot.hr.repository;

import com.erp.springboot.hr.entity.Overtime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OvertimeRepository extends JpaRepository<Overtime, Long> {

    // 특정 사용자의 모든 초과근무 기록을 조회하는 쿼리
    @Query("SELECT o FROM Overtime o WHERE o.employee.empId = :empId ORDER BY o.overtimeDate DESC, o.startTime DESC")
    List<Overtime> findByEmployeeEmpId(@Param("empId") String empId);

    // 특정 사원의 특정 월 연장근무 기록 조회 (승인된 건만) 쿼리 추가
    @Query("SELECT o FROM Overtime o WHERE o.employee.empId = :empId " +
           "AND FUNCTION('YEAR', o.overtimeDate) = :year " +
           "AND FUNCTION('MONTH', o.overtimeDate) = :month " +
           "AND o.status = 'APPROVED'")
    List<Overtime> findApprovedByEmployeeAndMonth(@Param("empId") String empId, @Param("year") int year, @Param("month") int month);
    
    // 결재자ID와 상태를 기준으로 초과근무 신청을 조회하는 쿼리 추가
    List<Overtime> findByApprover_EmpIdAndStatus(String approverId, String status);

    // 부서 코드로 결재 대기 중인 초과근무 요청을 조회하는 메소드
    List<Overtime> findByEmployee_Department_DeptCodeAndStatus(String deptCode, String status);
    
    // 상태(status)를 기준으로 모든 초과근무 신청을 조회하는 메서드
    List<Overtime> findByStatus(String status);
}