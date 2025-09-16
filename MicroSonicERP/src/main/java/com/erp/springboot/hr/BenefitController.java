package com.erp.springboot.hr;

import com.erp.springboot.hr.dto.BenefitRequestDTO;
import com.erp.springboot.hr.dto.BenefitResponseDTO;
import com.erp.springboot.hr.entity.BenefitType;
import com.erp.springboot.hr.service.BenefitService;
import com.erp.springboot.hr.service.OrganizationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/benefits")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class BenefitController {

    private final BenefitService benefitService;
    private final OrganizationService organizationService;

    // (직원용) 복리후생 신청
    @PostMapping("/request")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> requestBenefit(@RequestBody BenefitRequestDTO requestDto, Authentication authentication) {
        try {
            String empId = organizationService.getEmployeeIdByUsername(authentication.getName());
            benefitService.createBenefitRequest(requestDto, empId);
            return ResponseEntity.status(HttpStatus.CREATED).body("복리후생 신청이 완료되었습니다.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // (직원용) 내 복리후생 신청 내역 조회
    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<BenefitResponseDTO>> getMyBenefits(Authentication authentication) {
        String empId = organizationService.getEmployeeIdByUsername(authentication.getName());
        List<BenefitResponseDTO> benefits = benefitService.getBenefitsByEmployee(empId);
        return ResponseEntity.ok(benefits);
    }

    // (팀장/관리자용) 자신이 결재할 신청 목록만 조회 
    @GetMapping("/pending")
    @PreAuthorize("hasAuthority('ROLE_MANAGER') or hasAuthority('팀장')")
    public ResponseEntity<List<BenefitResponseDTO>> getPendingBenefitRequests(Authentication authentication) {
        String managerId = organizationService.getEmployeeIdByUsername(authentication.getName());
        List<BenefitResponseDTO> pendingBenefits = benefitService.getPendingBenefitsForManager(managerId);
        return ResponseEntity.ok(pendingBenefits);
    }

    // (팀장/관리자용) 복리후생 신청 결재
    @PostMapping("/process/{benefitId}")
    @PreAuthorize("hasAuthority('ROLE_MANAGER') or hasAuthority('팀장')")
    public ResponseEntity<String> processBenefitRequest(@PathVariable("benefitId") Long benefitId, 
                                                        @RequestParam("status") String status, 
                                                        Authentication authentication) {
        try {
            String approverId = organizationService.getEmployeeIdByUsername(authentication.getName());
            benefitService.processBenefitRequest(benefitId, status, approverId);
            return ResponseEntity.ok("신청이 성공적으로 처리되었습니다.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // (공용) 전체 복리후생 종류 목록 조회
    @GetMapping("/types")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<BenefitType>> getBenefitTypes() {
        List<BenefitType> types = benefitService.getAllBenefitTypes();
        return ResponseEntity.ok(types);
    }

    // 지급 가능한 (미지급&승인된) 복리후생 내역 조회 API
    @GetMapping("/payable")
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public ResponseEntity<List<BenefitResponseDTO>> getPayableBenefits(@RequestParam("empId") String empId) {
        List<BenefitResponseDTO> payableBenefits = benefitService.getPayableBenefits(empId);
        return ResponseEntity.ok(payableBenefits);
    }
}