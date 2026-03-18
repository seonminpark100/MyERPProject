package com.erp.springboot.hr.dto;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class GroupwareNoticeDTO {
    private String title;
    private String category;
    private LocalDate postedDate;
}