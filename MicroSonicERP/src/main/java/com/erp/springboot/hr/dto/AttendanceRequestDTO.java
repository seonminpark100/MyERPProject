package com.erp.springboot.hr.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import lombok.Data;

@Data
public class AttendanceRequestDTO {
    
    private String attendanceList; 

    private String etc;

    private LocalDate attendanceDate;
    
    private LocalTime startTime;
    
    private LocalTime endTime;
}
