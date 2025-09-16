package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.Department;
import lombok.Data;
import java.util.List;
import java.util.stream.Collectors;

@Data
public class DepartmentDTO {
    private String deptCode;
    private String deptName;
    private String deptDescription; 
    private List<EmployeeDTO> employees;

    public DepartmentDTO(Department department) {
        this.deptCode = department.getDeptCode();
        this.deptName = department.getDeptName();
        this.deptDescription = department.getDeptDescription(); 
        
        if (department.getEmployees() != null) {
            this.employees = department.getEmployees().stream()
                    .map(EmployeeDTO::new)
                    .collect(Collectors.toList());
        }
    }
}