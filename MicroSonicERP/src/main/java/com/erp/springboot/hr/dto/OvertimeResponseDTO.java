package com.erp.springboot.hr.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OvertimeResponseDTO {
    private double totalOvertimeHours;
    private BigDecimal overtimePay;
}