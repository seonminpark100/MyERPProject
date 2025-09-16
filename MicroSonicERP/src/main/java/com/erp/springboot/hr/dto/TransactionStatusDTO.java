package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.TransactionSlip;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Data
public class TransactionStatusDTO {
    private Long id;
    private String description;
    private LocalDate transactionDate;
    private BigDecimal totalAmount;
    private String status;
    private List<ApprovalLineDTO> approvalLines;

    public TransactionStatusDTO(TransactionSlip slip) {
        this.id = slip.getId();
        this.description = slip.getDescription();
        this.transactionDate = slip.getTransactionDate();
        this.totalAmount = slip.getTotalAmount();
        this.status = slip.getStatus().toString();
        
        // 결재선을 순서대로 정렬하여 DTO로 변환
        this.approvalLines = slip.getApprovalLines().stream()
                .sorted((a1, a2) -> Integer.compare(a1.getApprovalOrder(), a2.getApprovalOrder()))
                .map(ApprovalLineDTO::new)
                .collect(Collectors.toList());
    }
}