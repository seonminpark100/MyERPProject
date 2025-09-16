package com.erp.springboot.hr.dto;

import lombok.Data;
import java.util.List;

@Data
public class SalaryCreateRequestDTO {
    private String empId;
    private String paymentYearMonth;
    private List<AllowanceItemDTO> allowances;
    private List<AllowanceItemDTO> deductions;

    @Data
    public static class AllowanceItemDTO {
        private String itemName;
        private double amount;
        private String isTaxable;
        private Integer overtimeHours; 
    }
}
