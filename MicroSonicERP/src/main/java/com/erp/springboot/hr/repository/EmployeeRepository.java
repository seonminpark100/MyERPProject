package com.erp.springboot.hr.repository;

import com.erp.springboot.hr.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, String> {

    // 1. 특정 사원 정보 및 부서 정보 조회
    @Query("SELECT e FROM Employee e LEFT JOIN FETCH e.department WHERE e.empId = :empId")
    Optional<Employee> findByIdWithDepartment(@Param("empId") String empId);
    
    // 2. 모든 사원 목록과 부서 정보 조회
    @Query("SELECT DISTINCT e FROM Employee e LEFT JOIN FETCH e.department")
    List<Employee> findAllWithDepartments();

    // 3. 특정 부서에 속한 모든 사원 목록 조회
    @Query("SELECT e FROM Employee e WHERE e.department.deptCode = :deptCode")
    List<Employee> findByDepartmentDeptCode(@Param("deptCode") String deptCode);
    
    // 4. 사원 이름으로 검색 시 부서 정보 함께 조회 
    @Query("SELECT e FROM Employee e LEFT JOIN FETCH e.department WHERE e.empName LIKE CONCAT('%', :name, '%')")
    List<Employee> findByEmpNameContainingWithDepartments(@Param("name") String name);
    
    // 5. 특정 부서의 팀장을 찾는 메서드
    Optional<Employee> findByDepartmentDeptCodeAndEmpPosition(String deptCode, String empPosition);

    //  6. 동적 검색을 위한 쿼리 메소드

    // 이름으로 검색
    List<Employee> findByEmpNameContainingIgnoreCase(String name);

    // 부서명으로 검색
    List<Employee> findByDepartment_DeptNameContainingIgnoreCase(String departmentName);

    // 직책으로 검색
    List<Employee> findByEmpPositionContainingIgnoreCase(String position);

    // 전체(이름, 부서명, 직책) 검색
    List<Employee> findByEmpNameContainingIgnoreCaseOrDepartment_DeptNameContainingIgnoreCaseOrEmpPositionContainingIgnoreCase(String name, String departmentName, String position);
    
    // 7. 로그인 (이메일로 사용자 찾기)
    Optional<Employee> findByEmpEmail(String empEmail);
    
    // 8. 특정 부서의 팀장을 찾아옵니다. (결재 시스템에 활용)
    Optional<Employee> findByDeptCodeAndEmpPosition(String deptCode, String empPosition);
}
