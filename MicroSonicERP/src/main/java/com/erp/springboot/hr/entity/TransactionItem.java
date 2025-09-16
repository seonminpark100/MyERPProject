package com.erp.springboot.hr.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;

@Entity
@Table(name = "TRANSACTION_ITEMS")
@Data
public class TransactionItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "slip_id", nullable = false)
    @JsonBackReference
    private TransactionSlip transactionSlip;

    @Column(name = "account_name", nullable = false)
    private String accountName;

    @Column(name = "description")
    private String description;

    @Column(name = "debit", precision = 19, scale = 4)
    private BigDecimal debit;

    @Column(name = "credit", precision = 19, scale = 4)
    private BigDecimal credit;
}
