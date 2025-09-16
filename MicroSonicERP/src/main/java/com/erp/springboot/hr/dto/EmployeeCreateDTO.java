package com.erp.springboot.hr.dto;

import java.time.LocalDate;
import lombok.Data;

@Data
public class EmployeeCreateDTO {
    private String empId;
    private String empPw;
    private String empName;
    private String empPhone;
    private String empEmail;
    private String empRole;
    private String empPosition;
    private LocalDate empJoindate;
    private String empAddr;
    private String deptCode;
}