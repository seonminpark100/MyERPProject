package com.erp.springboot.hr.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "TAX_BRACKETS")
public class TaxBracket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "min_annual_salary", nullable = false)
    private Integer minAnnualSalary; // 연봉 구간 시작

    @Column(name = "max_annual_salary")
    private Integer maxAnnualSalary; // 연봉 구간 끝 (null이면 무한대)

    @Column(name = "tax_rate", nullable = false)
    private Double taxRate; // 세율 (예: 0.06)

    @Column(name = "deduction_amount", nullable = false)
    private Integer deductionAmount; // 연간 누진 공제액
}
