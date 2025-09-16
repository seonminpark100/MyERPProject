package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.TransactionSlip;
import lombok.Data;

import java.time.LocalDate;

@Data
public class PendingTransactionDTO {
    private Long id;
    private String description;
    private LocalDate transactionDate;
    private String authorName;

    public PendingTransactionDTO(TransactionSlip slip) {
        this.id = slip.getId();
        this.description = slip.getDescription();
        this.transactionDate = slip.getTransactionDate();
        if (slip.getAuthor() != null) {
            this.authorName = slip.getAuthor().getEmpName();
        }
    }
}
