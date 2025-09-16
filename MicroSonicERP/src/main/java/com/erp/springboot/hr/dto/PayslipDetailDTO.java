package com.erp.springboot.hr.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class PayslipDetailDTO {
	
    private String salaryCode;
    private String empId;
    private String employeeName; // 여기에 직원 이름 필드를 추가합니다.
    private String paymentYearMonth;
    private LocalDate salaryPaymentDate;
    private BigDecimal salaryTotalAmount;
    private BigDecimal totalDeduction;
    private BigDecimal netPay;
    private List<PayslipItemDto> items;

    private List<CalculationBasisDto> calculationBases;

    @Data
    public static class PayslipItemDto {
        private String itemType;
        private String itemName;
        private BigDecimal amount;
    }
    
    @Data
    public static class CalculationBasisDto {
        private String itemName; // 예: "연장근로수당"
        private String calculationFormula; // 예: "연장근로시간(16시간) x 15,822원 x 1.5"
        private BigDecimal calculatedAmount; // 예: 379728
    }
}

