package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.Employee;
import lombok.Data;
import lombok.NoArgsConstructor; // NoArgsConstructor 추가

import java.time.LocalDate;

@Data
@NoArgsConstructor
public class EmployeeDTO {
    private String empId;
    private String empName;
    private String empPosition;
    private String empRole;
    private String empEmail;
    private String empPhone;
    private String empAddr; 
    private String deptCode;
    private String deptName;
    private int enable;
    private LocalDate empJoindate; 
    private Integer annualSalary; 

    // 다른 DTO에서 변환 등을 위해 필요할 수 있으므로 유지합니다.
    public EmployeeDTO(String empId, String empName, String deptCode, String deptName) {
        this.empId = empId;
        this.empName = empName;
        this.deptCode = deptCode;
        this.deptName = deptName;
    }
    
    // 엔티티를 DTO로 변환하는 메인 생성자
    public EmployeeDTO(Employee employee) {
        this.empId = employee.getEmpId();
        this.empName = employee.getEmpName();
        this.empPosition = employee.getEmpPosition();
        this.empRole = employee.getEmpRole();
        this.empEmail = employee.getEmpEmail();
        this.empPhone = employee.getEmpPhone();
        this.enable = employee.getEnable();
        this.empJoindate = employee.getEmpJoindate();
        this.empAddr = employee.getEmpAddr(); 
        this.annualSalary = employee.getAnnualSalary(); // 연봉 정보 매핑 추가
        
        // 부서 정보가 null일 경우를 안전하게 처리합니다.
        if (employee.getDepartment() != null) {
            this.deptCode = employee.getDepartment().getDeptCode();
            this.deptName = employee.getDepartment().getDeptName();
        } else {
            // Department 객체는 없지만 dept_code 컬럼에 직접 접근할 수 있는 경우
            this.deptCode = employee.getDeptCode(); 
            this.deptName = "부서 없음"; // 부서 이름은 알 수 없으므로 기본값 설정
        }
    }
}

