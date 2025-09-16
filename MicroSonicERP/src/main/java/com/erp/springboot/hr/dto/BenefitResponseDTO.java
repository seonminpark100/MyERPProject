package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.Benefit;
import lombok.Data;

import java.time.LocalDate;

@Data
public class BenefitResponseDTO {

    private Long benefitId;
    private String empId;
    private String employeeName;
    private String benefitTypeName;
    private String isTaxable; 
    private LocalDate requestDate;
    private LocalDate paymentDate;
    private Long amount;
    private String description;
    private String status;

    public BenefitResponseDTO(Benefit benefit) {
        this.benefitId = benefit.getBenefitId();
        this.empId = benefit.getEmployee().getEmpId();
        this.employeeName = benefit.getEmployee().getEmpName();
        this.benefitTypeName = benefit.getBenefitType().getTypeName();
        this.isTaxable = benefit.getBenefitType().getIsTaxable();
        this.requestDate = benefit.getRequestDate();
        this.paymentDate = benefit.getPaymentDate();
        this.amount = benefit.getAmount();
        this.description = benefit.getDescription();
        this.status = benefit.getStatus();
    }
}