package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.Employee;
import lombok.Data;
import lombok.NoArgsConstructor;



@Data
@NoArgsConstructor
public class EmployeeDetailDTO {
    private String empId;
    private String empName;
    private String empPosition;
    private SimpleDepartmentDTO department;

    public EmployeeDetailDTO(Employee employee) {
        this.empId = employee.getEmpId();
        this.empName = employee.getEmpName();
        this.empPosition = employee.getEmpPosition();
        
        if (employee.getDepartment() != null) {
            this.department = new SimpleDepartmentDTO(employee.getDepartment());
        }
    }
}
