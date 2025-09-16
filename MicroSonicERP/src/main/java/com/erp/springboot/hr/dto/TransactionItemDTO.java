package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.TransactionItem;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
public class TransactionItemDTO {
    private String accountName;
    private String description;
    private BigDecimal debit;
    private BigDecimal credit;

    public TransactionItemDTO(TransactionItem item) {
        this.accountName = item.getAccountName();
        this.description = item.getDescription();
        this.debit = item.getDebit();
        this.credit = item.getCredit();
    }
}

