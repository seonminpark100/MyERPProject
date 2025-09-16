package com.erp.springboot.hr.service;

import com.erp.springboot.hr.dto.AttendanceRequestDTO;
import com.erp.springboot.hr.dto.AttendanceResponseDTO;
import com.erp.springboot.hr.dto.OvertimeRequestDTO;
import com.erp.springboot.hr.dto.OvertimeResponseDTO;
import com.erp.springboot.hr.dto.OvertimeApprovalDTO;
import com.erp.springboot.hr.entity.Attendance;
import com.erp.springboot.hr.entity.Employee;
import com.erp.springboot.hr.entity.Overtime;
import com.erp.springboot.hr.repository.AttendanceRepository;
import com.erp.springboot.hr.repository.EmployeeRepository;
import com.erp.springboot.hr.repository.OvertimeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final OvertimeRepository overtimeRepository;
    private final OrganizationService organizationService;

    public AttendanceService(AttendanceRepository attendanceRepository, EmployeeRepository employeeRepository, OvertimeRepository overtimeRepository, OrganizationService organizationService) {
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
        this.overtimeRepository = overtimeRepository;
        this.organizationService = organizationService;
    }

    public Attendance createAttendanceRecord(AttendanceRequestDTO dto, String empId) {
        Employee employee = employeeRepository.findByIdWithDepartment(empId)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + empId));

        Attendance attendance = new Attendance();
        
        attendance.setEmployee(employee);
        attendance.setAttendanceDate(dto.getAttendanceDate());
        attendance.setAttendanceList(dto.getAttendanceList());
        attendance.setEtc(dto.getEtc());
        attendance.setStatus("PENDING");

        if (dto.getStartTime() != null && dto.getEndTime() != null) {
            attendance.setStartTime(dto.getStartTime());
            attendance.setEndTime(dto.getEndTime());
        }

        if ("팀장".equals(employee.getEmpPosition())) {
            Employee generalManager = employeeRepository.findById("manager")
                    .orElseThrow(() -> new RuntimeException("General Manager not found."));
            attendance.setApprover(generalManager);
        } else {
            Employee teamLeader = employeeRepository.findByDepartmentDeptCodeAndEmpPosition(employee.getDepartment().getDeptCode(), "팀장")
                    .orElseThrow(() -> new RuntimeException("Team Leader not found for the department."));
            attendance.setApprover(teamLeader);
        }

        String code = "LEAVE-" + empId + "-" + dto.getAttendanceDate().toString().replace("-", "");
        attendance.setAttendanceCode(code);

        return attendanceRepository.save(attendance);
    }
    
    public String createOvertimeRequest(OvertimeRequestDTO dto, String empId) {
        Employee employee = employeeRepository.findByIdWithDepartment(empId)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + empId));
        
        Overtime overtime = new Overtime();
        
        overtime.setEmployee(employee);
        overtime.setOvertimeDate(dto.getOvertimeDate());
        overtime.setStartTime(dto.getOvertimeStartTime());
        overtime.setEndTime(dto.getOvertimeEndTime());
        overtime.setReason(dto.getOvertimeReason());
        overtime.setStatus("PENDING");

        if ("팀장".equals(employee.getEmpPosition())) {
            Employee generalManager = employeeRepository.findById("manager")
                    .orElseThrow(() -> new RuntimeException("General Manager not found."));
            overtime.setApprover(generalManager);
        } else {
            Employee teamLeader = employeeRepository.findByDepartmentDeptCodeAndEmpPosition(employee.getDepartment().getDeptCode(), "팀장")
                    .orElseThrow(() -> new RuntimeException("Team Leader not found for the department."));
            overtime.setApprover(teamLeader);
        }
        
        overtimeRepository.save(overtime);
        return "초과근무 신청이 완료되었습니다.";
    }

    // 관리자가 결재할 휴가 신청 내역을 조회하는 메서드
    @Transactional(readOnly = true)
    public List<AttendanceResponseDTO> getPendingRequestsForApprover(String approverId, String approverPosition) {
        if ("팀장".equals(approverPosition)) {
            String deptCode = organizationService.getEmployeeDepartmentCode(approverId);
            List<Attendance> attendances = attendanceRepository.findPendingRequestsByDeptCode(deptCode);
            return attendances.stream().map(AttendanceResponseDTO::new).collect(Collectors.toList());
        } else {
            List<Object[]> results = attendanceRepository.findPendingRequestsWithRequesterInfoByApproverId(approverId);
            return results.stream()
                    .map(result -> new AttendanceResponseDTO((Attendance) result[0], (String) result[1], (String) result[2]))
                    .collect(Collectors.toList());
        }
    }
    
    //  관리자가 결재할 초과근무 목록 조회 메서드
    @Transactional(readOnly = true)
    public List<OvertimeApprovalDTO> getPendingOvertimeRequestsForApprover(String approverId, String approverPosition) {
        List<Overtime> pendingOvertimes;
        
        // ⭐ 수정된 로직: approverPosition에 따라 다른 로직을 적용
        if ("팀장".equals(approverPosition)) {
            // 팀장인 경우, 자신의 부서에 있는 PENDING 요청만 가져옴
            String deptCode = organizationService.getEmployeeDepartmentCode(approverId);
            pendingOvertimes = overtimeRepository.findByEmployee_Department_DeptCodeAndStatus(deptCode, "PENDING");
        } else if ("인사팀".equals(approverPosition) || "경영관리직".equals(approverPosition)) { // 또는 다른 HR/Manager 역할
            // 인사팀 또는 매니저인 경우, 모든 PENDING 요청을 가져옴
            pendingOvertimes = overtimeRepository.findByStatus("PENDING");
        } else {
            // 기타 다른 역할은 아무것도 가져오지 않음
            pendingOvertimes = new ArrayList<>();
        }
        
        return pendingOvertimes.stream()
            .map(overtime -> {
                OvertimeApprovalDTO dto = new OvertimeApprovalDTO();
                dto.setId(overtime.getId());
                dto.setEmpId(overtime.getEmployee().getEmpId());
                dto.setEmployeeName(overtime.getEmployee().getEmpName());
                dto.setOvertimeDate(overtime.getOvertimeDate());
                dto.setStartTime(overtime.getStartTime());
                dto.setEndTime(overtime.getEndTime());
                dto.setReason(overtime.getReason());
                return dto;
            })
            .collect(Collectors.toList());
    }

    // 직원이 자신의 휴가/초과근무 신청 내역을 조회하는 메서드
    @Transactional(readOnly = true)
    public List<AttendanceResponseDTO> getAttendanceRecordsByEmpId(String empId) {
        List<Object[]> results = attendanceRepository.findAttendanceRecordsWithRequesterInfo(empId);

        return results.stream()
                .map(result -> new AttendanceResponseDTO((Attendance) result[0], (String) result[1], (String) result[2]))
                .collect(Collectors.toList());
    }

    // 휴가 신청을 처리하는 메서드
    public Attendance processLeaveRequest(String attendanceCode, String status) {
        Attendance attendance = attendanceRepository.findById(attendanceCode)
                .orElseThrow(() -> new RuntimeException("Attendance record not found with code: " + attendanceCode));
        
        if (!"APPROVED".equals(status) && !"REJECTED".equals(status)) {
            throw new IllegalArgumentException("Invalid status: " + status);
        }
        
        attendance.setStatus(status);
        return attendanceRepository.save(attendance);
    }
    
    // 초과근무 신청을 처리하는 메서드
    public Overtime processOvertimeRequest(Long id, String status) {
        Overtime overtime = overtimeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Overtime record not found with id: " + id));

        if (!"APPROVED".equals(status) && !"REJECTED".equals(status)) {
            throw new IllegalArgumentException("Invalid status: " + status);
        }
        
        overtime.setStatus(status);
        return overtimeRepository.save(overtime);
    }

    // 휴가 신청을 취소하는 메서드
    public Attendance cancelLeaveRequest(String attendanceCode, String empId) {
        Attendance attendance = attendanceRepository.findById(attendanceCode)
                .orElseThrow(() -> new RuntimeException("Attendance record not found with code: " + attendanceCode));
        
        if (!attendance.getEmployee().getEmpId().equals(empId)) {
            throw new RuntimeException("You do not have permission to cancel this request.");
        }
        
        if (!"PENDING".equals(attendance.getStatus())) {
            throw new RuntimeException("Only pending requests can be canceled.");
        }
        
        attendance.setStatus("CANCELED");
        return attendanceRepository.save(attendance);
    }

    // 초과근무 신청을 취소하는 메서드
    public Overtime cancelOvertimeRequest(Long id, String empId) {
        Overtime overtime = overtimeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Overtime record not found with id: " + id));

        if (!overtime.getEmployee().getEmpId().equals(empId)) {
            throw new RuntimeException("You do not have permission to cancel this request.");
        }

        if (!"PENDING".equals(overtime.getStatus())) {
            throw new RuntimeException("Only pending requests can be canceled.");
        }

        overtime.setStatus("CANCELED");
        return overtimeRepository.save(overtime);
    }

    // 총 연차 수 반환
    public double getTotalAnnualLeave(String empId) {
        return 15.0; 
    }

    // 사용한 연차 수 계산 및 반환
    @Transactional(readOnly = true)
    public double getUsedAnnualLeave(String empId) {
        List<Attendance> approvedRequests = attendanceRepository.findApprovedRequestsByEmployeeId(empId);
        
        return approvedRequests.stream()
                .mapToDouble(request -> {
                    String leaveType = request.getAttendanceList();
                    if ("연차".equals(leaveType)) return 1.0;
                    if ("오전반차".equals(leaveType) || "오후반차".equals(leaveType)) return 0.5;
                    if ("시간연차".equals(leaveType) && request.getStartTime() != null && request.getEndTime() != null) {
                        Duration duration = Duration.between(request.getStartTime(), request.getEndTime());
                        return duration.toMinutes() / 480.0;
                    }
                    return 0.0;
                })
                .sum();
    }
    
    // 로그인한 사용자의 연차 정보 반환
    @Transactional(readOnly = true)
    public Map<String, Object> getAnnualLeaveInfo(String empId) {
        double totalLeave = getTotalAnnualLeave(empId);
        double usedLeave = getUsedAnnualLeave(empId);
        
        Map<String, Object> leaveInfo = new HashMap<>();
        leaveInfo.put("totalAnnualLeave", totalLeave);
        leaveInfo.put("usedAnnualLeave", usedLeave);
        
        return leaveInfo;
    }

    // 연장근무 수당 조회
    @Transactional(readOnly = true)
    public OvertimeResponseDTO calculateOvertimeForMonth(String empId, YearMonth yearMonth) {
        List<Overtime> overtimes = overtimeRepository.findApprovedByEmployeeAndMonth(empId, yearMonth.getYear(), yearMonth.getMonthValue());

        long totalMinutes = overtimes.stream()
                .mapToLong(o -> {
                    Duration duration = Duration.between(o.getStartTime(), o.getEndTime());
                    return duration.isNegative() ? 0 : duration.toMinutes();
                })
                .sum();
        double totalHours = totalMinutes / 60.0;

        Employee employee = employeeRepository.findById(empId)
            .orElseThrow(() -> new RuntimeException("직원 정보를 찾을 수 없습니다."));
        
        if (employee.getAnnualSalary() == null || employee.getAnnualSalary() == 0) {
            return new OvertimeResponseDTO(0.0, BigDecimal.ZERO);
        }

        double monthlySalary = (double) employee.getAnnualSalary() / 12;
        double hourlyWage = monthlySalary / 209;

        double pay = hourlyWage * totalHours * 1.5;

        OvertimeResponseDTO dto = new OvertimeResponseDTO();
        dto.setTotalOvertimeHours(totalHours);
        
        BigDecimal overtimePay = BigDecimal.valueOf(pay).setScale(0, RoundingMode.HALF_UP);
        dto.setOvertimePay(overtimePay);
        
        return dto;
    }
}