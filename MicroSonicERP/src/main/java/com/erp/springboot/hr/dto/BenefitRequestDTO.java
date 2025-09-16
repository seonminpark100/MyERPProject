package com.erp.springboot.hr.dto;

import lombok.Data;

@Data
public class BenefitRequestDTO {

    private Integer benefitTypeId; // 신청할 복리후생 종류의 ID
    private String description;    // 신청 사유
    
}