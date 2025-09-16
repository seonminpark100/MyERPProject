package com.erp.springboot.hr;

import com.erp.springboot.hr.dto.*;
import com.erp.springboot.hr.service.AttendanceService;
import com.erp.springboot.hr.service.OrganizationService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hr/attendance")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final OrganizationService organizationService;

    // 초과근무 신청 API
    @PostMapping("/overtime/request")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> requestOvertime(@RequestBody OvertimeRequestDTO requestDto, Authentication authentication) {
        String empId = organizationService.getEmployeeIdByUsername(authentication.getName());
        try {
            String message = attendanceService.createOvertimeRequest(requestDto, empId);
            return ResponseEntity.status(HttpStatus.CREATED).body(message);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 직원이 휴가를 신청하는 API
    @PostMapping("/request")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> requestLeave(@RequestBody AttendanceRequestDTO attendanceRequestDTO, Authentication authentication) {
        String empId = organizationService.getEmployeeIdByUsername(authentication.getName());
        try {
            attendanceService.createAttendanceRecord(attendanceRequestDTO, empId);
            return ResponseEntity.ok("휴가 신청이 성공적으로 등록되었습니다.");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 직원이 자신의 휴가/초과근무 신청 내역을 조회하는 API
    @GetMapping("/my-requests")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<AttendanceResponseDTO>> getMyLeaveRequests(Authentication authentication) {
        String empId = organizationService.getEmployeeIdByUsername(authentication.getName());
        List<AttendanceResponseDTO> records = attendanceService.getAttendanceRecordsByEmpId(empId);
        return ResponseEntity.ok(records);
    }

    // 관리자가 결재할 휴가 신청 내역을 조회하는 API
    @GetMapping("/pending-requests")
    @PreAuthorize("hasAnyAuthority('ROLE_MANAGER', 'ROLE_HR', 'ROLE_TEAM_LEADER')") // 권한 기반으로 변경
    public ResponseEntity<List<AttendanceResponseDTO>> getPendingRequests(Authentication authentication) {
        String approverId = organizationService.getEmployeeIdByUsername(authentication.getName());
        String approverPosition = organizationService.getEmployeePosition(approverId);
        List<AttendanceResponseDTO> records = attendanceService.getPendingRequestsForApprover(approverId, approverPosition);
        return ResponseEntity.ok(records);
    }

    // 관리자가 휴가 신청을 처리(승인/반려)하는 API
    @PostMapping("/process/{attendanceCode}")
    @PreAuthorize("hasAnyAuthority('ROLE_MANAGER', 'ROLE_HR', 'ROLE_TEAM_LEADER')") // 권한 기반으로 변경
    public ResponseEntity<String> processRequest(
            @PathVariable("attendanceCode") String attendanceCode,
            @RequestBody AttendanceStatusDTO payload) {
        try {
            attendanceService.processLeaveRequest(attendanceCode, payload.getStatus());
            return ResponseEntity.ok("신청이 성공적으로 처리되었습니다.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    // 직원이 자신의 휴가 신청을 취소하는 API
    @PostMapping("/cancel/{attendanceCode}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> cancelRequest(@PathVariable("attendanceCode") String attendanceCode, Authentication authentication) {
        String empId = organizationService.getEmployeeIdByUsername(authentication.getName());
        try {
            attendanceService.cancelLeaveRequest(attendanceCode, empId);
            return ResponseEntity.ok("신청이 성공적으로 취소되었습니다.");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 로그인한 사용자의 연차 정보를 반환하는 API
    @GetMapping("/annual-leave-info")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getAnnualLeaveInfo(Authentication authentication) {
        String empId = organizationService.getEmployeeIdByUsername(authentication.getName());
        Map<String, Object> leaveInfo = attendanceService.getAnnualLeaveInfo(empId);
        return ResponseEntity.ok(leaveInfo);
    }
    
    // 연장근무 수당 조회 API
    @GetMapping("/overtime")
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public ResponseEntity<?> getOvertimePay(
            @RequestParam("empId") String empId,
            @RequestParam("yearMonth") @DateTimeFormat(pattern = "yyyy-MM") YearMonth yearMonth) {
        try {
            OvertimeResponseDTO overtimeData = attendanceService.calculateOvertimeForMonth(empId, yearMonth);
            return ResponseEntity.ok(overtimeData);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }
    
    // 관리자가 결재할 초과근무 목록 API 엔드포인트 수정
    @GetMapping("/overtime/pending-requests") 
    @PreAuthorize("hasAnyAuthority('ROLE_MANAGER', 'ROLE_HR', 'ROLE_TEAM_LEADER')") // 권한 기반으로 변경
    public ResponseEntity<List<OvertimeApprovalDTO>> getPendingOvertimeRequests(Authentication authentication) {
        String approverId = organizationService.getEmployeeIdByUsername(authentication.getName());
        String approverPosition = organizationService.getEmployeePosition(approverId);
        List<OvertimeApprovalDTO> pendingOvertimes = attendanceService.getPendingOvertimeRequestsForApprover(approverId, approverPosition);
        return ResponseEntity.ok(pendingOvertimes);
    }
    
    // 인사팀 혹은 팀장이 초과근무 신청을 처리하는 API
    @PostMapping("/overtime/process/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_MANAGER', 'ROLE_HR', 'ROLE_TEAM_LEADER')") // 권한 기반으로 변경
    public ResponseEntity<String> processOvertimeRequest(@PathVariable Long id, @RequestParam String status) {
        try {
            attendanceService.processOvertimeRequest(id, status);
            return ResponseEntity.ok("초과 근무 요청이 처리되었습니다.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    // 직원이 초과근무 신청을 취소하는 API
    @PostMapping("/overtime/cancel/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> cancelOvertimeRequest(@PathVariable Long id, Authentication authentication) {
        String empId = organizationService.getEmployeeIdByUsername(authentication.getName());
        try {
            attendanceService.cancelOvertimeRequest(id, empId);
            return ResponseEntity.ok("초과 근무 요청이 취소되었습니다.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}