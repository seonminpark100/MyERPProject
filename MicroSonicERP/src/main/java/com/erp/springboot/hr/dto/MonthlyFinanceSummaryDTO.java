package com.erp.springboot.hr.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class MonthlyFinanceSummaryDTO {
    private int year;
    private int month;
    private BigDecimal totalRevenue;
    private BigDecimal totalExpense;
    private BigDecimal totalPurchase;
    private BigDecimal netIncome;
}