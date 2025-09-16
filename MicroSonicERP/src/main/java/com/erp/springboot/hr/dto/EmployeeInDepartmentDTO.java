package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.Employee;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class EmployeeInDepartmentDTO {
    private String empId;
    private String empName;
    private String empPosition;

    public EmployeeInDepartmentDTO(Employee employee) {
        this.empId = employee.getEmpId();
        this.empName = employee.getEmpName();
        this.empPosition = employee.getEmpPosition();
    }
}