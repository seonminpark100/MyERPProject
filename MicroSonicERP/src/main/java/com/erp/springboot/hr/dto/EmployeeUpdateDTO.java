package com.erp.springboot.hr.dto;

import lombok.Data;

@Data
public class EmployeeUpdateDTO {
    private String empName;
    private String empAddr;
    private String contact;
    private String email;
    private String currentPassword;
    private String newPassword;
}

