package com.erp.springboot.hr.dto;

import lombok.Data;

@Data
public class EmployeeHrUpdateDTO {

    private String empName;
    private String empPosition;
    private String contact;
    private String email;
    private String empAddr;
    private String departmentDeptCode; 
}

