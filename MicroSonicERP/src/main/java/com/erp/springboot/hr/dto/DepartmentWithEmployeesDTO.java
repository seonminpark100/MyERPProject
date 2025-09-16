package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.Department;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
public class DepartmentWithEmployeesDTO {
    private String deptCode;
    private String deptName;
    private String deptDescription;
    
    private List<EmployeeInDepartmentDTO> employees;

    public DepartmentWithEmployeesDTO(Department department) {
        this.deptCode = department.getDeptCode();
        this.deptName = department.getDeptName();
        this.deptDescription = department.getDeptDescription();
        
        if (department.getEmployees() != null) {
            this.employees = department.getEmployees().stream()
                    .map(EmployeeInDepartmentDTO::new)
                    .collect(Collectors.toList());
        }
    }
}