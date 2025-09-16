package com.erp.springboot.hr;

import com.erp.springboot.hr.dto.PayslipDetailDTO;
import com.erp.springboot.hr.dto.SalaryCreateRequestDTO;
import com.erp.springboot.hr.entity.TaxBracket;
import com.erp.springboot.hr.service.SalaryService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/salaries")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('ROLE_HR')")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class SalaryController {

    private final SalaryService salaryService;

    // 급여 명세서 생성
    @PostMapping
    public ResponseEntity<String> createPayslip(@RequestBody SalaryCreateRequestDTO requestDto) {
        String createdSalaryCode = salaryService.createPayslip(requestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdSalaryCode);
    }

    // 급여 명세서 상세 조회
    @GetMapping("/{salaryCode}")
    public ResponseEntity<PayslipDetailDTO> getPayslip(@PathVariable("salaryCode") String salaryCode) {
        PayslipDetailDTO payslipDto = salaryService.getPayslip(salaryCode);
        return ResponseEntity.ok(payslipDto);
    }

    // 급여 명세서 이메일 발송
    @PostMapping("/{salaryCode}/send-email")
    public ResponseEntity<String> sendPayslipEmail(@PathVariable("salaryCode") String salaryCode) {
        salaryService.sendPayslipByEmail(salaryCode);
        return ResponseEntity.ok("'" + salaryCode + "' 명세서를 성공적으로 발송했습니다.");
    }
    
    // '지급 대기' 명세서 목록 조회
    @GetMapping("/pending")
    public ResponseEntity<List<PayslipDetailDTO>> getPendingPayslips() {
        List<PayslipDetailDTO> pendingPayslips = salaryService.getPendingPayslips();
        return ResponseEntity.ok(pendingPayslips);
    }

    // 모든 명세서 목록 조회
    @GetMapping("/all")
    public ResponseEntity<List<PayslipDetailDTO>> getAllPayslips() {
        List<PayslipDetailDTO> allPayslips = salaryService.getAllPayslips();
        return ResponseEntity.ok(allPayslips);
    }

    // 명세서 일괄 지급 처리
    @PostMapping("/process-batch")
    public ResponseEntity<Void> processBatchPayslips(@RequestBody List<String> salaryCodes) {
        salaryService.processBatchPayslips(salaryCodes);
        return ResponseEntity.ok().build();
    }

    // 직원의 최근 급여 내역 조회
    @GetMapping("/employee/{empId}/latest")
    public ResponseEntity<PayslipDetailDTO> getLatestPayslip(@PathVariable("empId") String empId) {
        try {
            PayslipDetailDTO payslipDto = salaryService.getLatestPayslipDetails(empId);
            return ResponseEntity.ok(payslipDto);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    // 명세서 일괄 자동 생성 (재사용)
    @PostMapping("/reuse-batch")
    public ResponseEntity<Map<String, List<String>>> reuseBatchPayslips(@RequestBody Map<String, Object> request) {
        List<String> salaryCodes = (List<String>) request.get("salaryCodes");
        String newYearMonth = (String) request.get("newYearMonth");

        Map<String, List<String>> result = salaryService.batchCreateNewPayslips(salaryCodes, newYearMonth);
        return ResponseEntity.ok(result);
    }
    
    // 연봉에 따른 세율 구간 정보 조회
    @GetMapping("/tax-bracket")
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public ResponseEntity<TaxBracket> getTaxBracket(@RequestParam("annualSalary") long annualSalary) {
        try {
            TaxBracket bracket = salaryService.getTaxBracketForSalary(annualSalary);
            return ResponseEntity.ok(bracket);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // 급여 명세서 삭제 API ⭐
    @DeleteMapping("/{salaryCode}")
    public ResponseEntity<Void> deletePayslip(@PathVariable("salaryCode") String salaryCode) {
        salaryService.deletePayslip(salaryCode);
        return ResponseEntity.noContent().build();
    }
}