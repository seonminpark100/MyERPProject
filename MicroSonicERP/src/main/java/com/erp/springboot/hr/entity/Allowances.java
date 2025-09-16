package com.erp.springboot.hr.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ALLOWANCES")
@Data
@NoArgsConstructor
public class Allowances {
    
    @Id
    @Column(name = "ITEM_ID", length = 50)
    private String itemId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "SALARY_CODE", nullable = false)
    private Salaries salary;


    @Column(name = "ITEM_TYPE", length = 20, nullable = false)
    private String itemType;

    @Column(name = "ITEM_NAME", length = 50, nullable = false)
    private String itemName;

    @Column(name = "AMOUNT", nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(name = "IS_TAXABLE", length = 5, nullable = false)
    private Boolean isTaxable;
}