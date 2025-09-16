package com.erp.springboot.hr.dto;

import java.time.LocalDate;
import java.util.List;

import lombok.Data;

@Data
public class TransactionCreateDTO {
    private LocalDate transactionDate;
    private String description;
    private List<TransactionItemDTO> items;
    private List<String> approvers;
    private List<String> agreers;
    private List<String> referrers;
}
