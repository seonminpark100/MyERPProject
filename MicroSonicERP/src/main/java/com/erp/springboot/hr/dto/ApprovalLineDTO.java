package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.ApprovalLine;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ApprovalLineDTO {
    private String approverName;
    private String status;
    private LocalDateTime approvedAt;
    private int approvalOrder;

    public ApprovalLineDTO(ApprovalLine approvalLine) {
        this.approverName = approvalLine.getApprover().getEmpName();
        this.status = approvalLine.getStatus().toString();
        this.approvedAt = approvalLine.getApprovedAt();
        this.approvalOrder = approvalLine.getApprovalOrder();
    }
}