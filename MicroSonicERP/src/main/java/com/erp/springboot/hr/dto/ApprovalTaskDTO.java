package com.erp.springboot.hr.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import com.erp.springboot.hr.entity.TransactionSlip;

import lombok.Data;

@Data
public class ApprovalTaskDTO {
    private Long slipId;
    private String description;
    private LocalDate transactionDate;
    private BigDecimal totalAmount;
    private String authorName;
    
    private List<TransactionItemDTO> items;

    public ApprovalTaskDTO(TransactionSlip slip) {
        this.slipId = slip.getId();
        this.description = slip.getDescription();
        this.transactionDate = slip.getTransactionDate();
        this.totalAmount = slip.getTotalAmount();
        this.authorName = slip.getAuthor().getEmpName();
        
        if (slip.getItems() != null) {
            this.items = slip.getItems().stream()
                .map(TransactionItemDTO::new)
                .collect(Collectors.toList());
        }
    }
}

