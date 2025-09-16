package com.erp.springboot.hr.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryDTO {
    private long pendingApprovals;
    private long mySubmissions;
    private long myReferences;
}
