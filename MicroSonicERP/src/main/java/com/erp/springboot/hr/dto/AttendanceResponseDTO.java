package com.erp.springboot.hr.dto;

import com.erp.springboot.hr.entity.Attendance;
import lombok.Data;
import java.time.LocalDate;

@Data
public class AttendanceResponseDTO {
    
    private String attendanceCode;
    private String attendanceList;
    private LocalDate attendanceDate;
    private String etc;
    private String status;
    private String requesterName; 
    private String requesterId;  

    public AttendanceResponseDTO(Attendance attendance) {
        this.attendanceCode = attendance.getAttendanceCode();
        this.attendanceList = attendance.getAttendanceList();
        this.attendanceDate = attendance.getAttendanceDate();
        this.etc = attendance.getEtc();
        this.status = attendance.getStatus();
        
        if (attendance.getEmployee() != null) {
            this.requesterName = attendance.getEmployee().getEmpName();
            this.requesterId = attendance.getEmployee().getEmpId();
        } else {
            this.requesterName = "정보 없음";
            this.requesterId = "정보 없음";
        }
    }
    
    public AttendanceResponseDTO(Attendance attendance, String requesterName, String requesterId) {
        this.attendanceCode = attendance.getAttendanceCode();
        this.attendanceList = attendance.getAttendanceList();
        this.attendanceDate = attendance.getAttendanceDate();
        this.etc = attendance.getEtc();
        this.status = attendance.getStatus();
        this.requesterName = requesterName;
        this.requesterId = requesterId;
    }
}