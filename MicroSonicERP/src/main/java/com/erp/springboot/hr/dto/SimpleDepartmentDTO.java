package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.Department;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
public class SimpleDepartmentDTO {
    private String deptCode;
    private String deptName;

    public SimpleDepartmentDTO(Department department) {
        if (department != null) {
            this.deptCode = department.getDeptCode();
            this.deptName = department.getDeptName();
        }
    }
}
