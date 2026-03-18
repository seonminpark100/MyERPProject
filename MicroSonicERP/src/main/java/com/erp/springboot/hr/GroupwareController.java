package com.erp.springboot.hr;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.erp.springboot.hr.dto.GroupwareNoticeDTO;
import com.erp.springboot.hr.dto.GroupwareSummaryDTO;
import com.erp.springboot.hr.entity.ApprovalStatus;
import com.erp.springboot.hr.repository.AttendanceRepository;
import com.erp.springboot.hr.repository.EmployeeRepository;
import com.erp.springboot.hr.repository.TransactionSlipRepository;
import com.erp.springboot.hr.service.OrganizationService;

@RestController
@RequestMapping("/api/groupware")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class GroupwareController {

    private final OrganizationService organizationService;
    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final TransactionSlipRepository transactionSlipRepository;

    public GroupwareController(
            OrganizationService organizationService,
            EmployeeRepository employeeRepository,
            AttendanceRepository attendanceRepository,
            TransactionSlipRepository transactionSlipRepository
    ) {
        this.organizationService = organizationService;
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
        this.transactionSlipRepository = transactionSlipRepository;
    }

    @GetMapping("/summary")
    public ResponseEntity<GroupwareSummaryDTO> getSummary(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String currentUserId = organizationService.getEmployeeIdByUsername(authentication.getName());

        GroupwareSummaryDTO summary = new GroupwareSummaryDTO(
                employeeRepository.count(),
                attendanceRepository.countByStatus("PENDING"),
                transactionSlipRepository.countByStatus(ApprovalStatus.PENDING),
                transactionSlipRepository.countByStatusAndAuthor_EmpId(ApprovalStatus.PENDING, currentUserId),
                transactionSlipRepository.countByAuthor_EmpId(currentUserId)
        );

        return ResponseEntity.ok(summary);
    }

    @GetMapping("/notices")
    public ResponseEntity<List<GroupwareNoticeDTO>> getNotices() {
        List<GroupwareNoticeDTO> notices = List.of(
                new GroupwareNoticeDTO("2026년 1분기 전사 타운홀 안내", "사내공지", LocalDate.now().minusDays(2)),
                new GroupwareNoticeDTO("전표 상신 시 필수 증빙 첨부 정책", "회계", LocalDate.now().minusDays(5)),
                new GroupwareNoticeDTO("연차/반차 신청 절차 변경", "인사", LocalDate.now().minusDays(8)),
                new GroupwareNoticeDTO("공용 회의실 예약 기능 시범 운영", "그룹웨어", LocalDate.now().minusDays(11))
        );
        return ResponseEntity.ok(notices);
    }
}