package com.erp.springboot.hr.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class GroupwareSummaryDTO {
    private long totalEmployees;
    private long pendingAttendances;
    private long pendingTransactions;
    private long myPendingTransactions;
    private long mySubmittedTransactions;
}