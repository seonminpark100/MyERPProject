package com.erp.springboot.hr.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "SALARIES")
@Data
@NoArgsConstructor
public class Salaries {

    @Id
    @Column(name = "SALARY_CODE", length = 50)
    private String salaryCode;

    @Column(name = "EMP_ID", length = 50, nullable = false)
    private String empId;

    @Column(name = "PAYMENT_YEAR_MONTH", length = 10, nullable = false)
    private String paymentYearMonth;

    @Column(name = "SALARY_PAYMENT_DATE", nullable = false)
    private LocalDate salaryPaymentDate;

    @Column(name = "SALARY_TOTAL_AMOUNT", nullable = false, precision = 10, scale = 2)
    private BigDecimal salaryTotalAmount;

    @Column(name = "TOTAL_DEDUCTION", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalDeduction;

    @Column(name = "SALARY_NET_PAY", nullable = false, precision = 10, scale = 2)
    private BigDecimal salaryNetPay;

    @Column(name = "STATUS", length = 20)
    private String status;
}

