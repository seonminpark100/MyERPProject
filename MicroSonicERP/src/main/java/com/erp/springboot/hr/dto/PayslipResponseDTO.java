package com.erp.springboot.hr.dto;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class PayslipResponseDTO {
    private String salaryCode;
    private String empId;
    private String paymentYearMonth;
    private LocalDate salaryPaymentDate;
    private BigDecimal salaryTotalAmount;
    private BigDecimal totalDeduction;
    private BigDecimal salaryNetPay;
    
    private List<PayslipItemDto> items;

    @Getter 
    @Setter
    public static class PayslipItemDto {
        private String itemType;
        private String itemName;
        private BigDecimal amount;
    }
}