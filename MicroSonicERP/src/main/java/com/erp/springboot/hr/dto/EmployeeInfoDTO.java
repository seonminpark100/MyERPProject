package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.Employee;

import lombok.Data;

@Data
public class EmployeeInfoDTO {

    private String empId;
    private String name;
    private String departmentName;
    private String position;
    private String contact;
    private String email;

    public EmployeeInfoDTO(Employee employee) {
        this.empId = employee.getEmpId();
        this.name = employee.getEmpName();
        this.departmentName = (employee.getDepartment() != null) ? employee.getDepartment().getDeptName() : "미지정";
        this.position = employee.getEmpPosition();
        this.contact = employee.getEmpPhone();
        this.email = employee.getEmpEmail();
    }
}
