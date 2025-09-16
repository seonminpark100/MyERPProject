package com.erp.springboot.hr.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "TRANSACTION_SLIPS")
@Data
// ✅ [수정] ToString, EqualsAndHashCode에 approvalLines도 제외하여 순환 참조를 방지합니다.
@ToString(exclude = {"items", "approvalLines"})
@EqualsAndHashCode(exclude = {"items", "approvalLines"})
public class TransactionSlip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "transaction_date", nullable = false)
    private LocalDate transactionDate;

    @Column(name = "description")
    private String description;

    @Column(name = "total_amount", nullable = false)
    private BigDecimal totalAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ApprovalStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", nullable = false)
    private Employee author;
    
    @OneToMany(mappedBy = "transactionSlip", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<TransactionItem> items = new ArrayList<>();
    
    @OneToMany(mappedBy = "transactionSlip", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<ApprovalLine> approvalLines = new ArrayList<>();
}

