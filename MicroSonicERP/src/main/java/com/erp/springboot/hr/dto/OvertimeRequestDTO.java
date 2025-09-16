package com.erp.springboot.hr.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class OvertimeRequestDTO {
    private LocalDate overtimeDate;
    private LocalTime overtimeStartTime;
    private LocalTime overtimeEndTime;
    private String overtimeReason;
}
