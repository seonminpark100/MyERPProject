package com.erp.springboot.hr.service;

import com.erp.springboot.hr.dto.BenefitRequestDTO;
import com.erp.springboot.hr.dto.BenefitResponseDTO;
import com.erp.springboot.hr.entity.Benefit;
import com.erp.springboot.hr.entity.BenefitType;
import com.erp.springboot.hr.entity.Employee;
import com.erp.springboot.hr.repository.BenefitRepository;
import com.erp.springboot.hr.repository.BenefitTypeRepository;
import com.erp.springboot.hr.repository.EmployeeRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class BenefitService {

    private final BenefitRepository benefitRepository;
    private final BenefitTypeRepository benefitTypeRepository;
    private final EmployeeRepository employeeRepository;

    // 기준 금액을 DB에서 가져와 자동 설정하도록 로직 확립
    public void createBenefitRequest(BenefitRequestDTO dto, String empId) {
        Employee employee = employeeRepository.findByIdWithDepartment(empId)
                .orElseThrow(() -> new EntityNotFoundException("직원을 찾을 수 없습니다: " + empId));
        
        BenefitType benefitType = benefitTypeRepository.findById(dto.getBenefitTypeId())
                .orElseThrow(() -> new EntityNotFoundException("복리후생 종류를 찾을 수 없습니다: " + dto.getBenefitTypeId()));

        Benefit benefit = new Benefit();
        benefit.setEmployee(employee);
        benefit.setBenefitType(benefitType);
        benefit.setAmount(benefitType.getStandardAmount()); 
        benefit.setDescription(dto.getDescription());
        benefit.setRequestDate(LocalDate.now());
        benefit.setStatus("PENDING");

        // 결재자 지정 로직
        if ("팀장".equals(employee.getEmpPosition())) {
            Employee generalManager = employeeRepository.findById("manager")
                    .orElseThrow(() -> new RuntimeException("총괄 관리자를 찾을 수 없습니다."));
            benefit.setApprover(generalManager);
        } else {
            Employee teamLeader = employeeRepository.findByDepartmentDeptCodeAndEmpPosition(employee.getDepartment().getDeptCode(), "팀장")
                    .orElseThrow(() -> new RuntimeException("소속 부서의 팀장을 찾을 수 없습니다."));
            benefit.setApprover(teamLeader);
        }

        benefitRepository.save(benefit);
    }

    // 결재 시 권한(본인의 결재 건이 맞는지) 확인 로직
    public void processBenefitRequest(Long benefitId, String status, String approverId) {
        Benefit benefit = benefitRepository.findById(benefitId)
                .orElseThrow(() -> new EntityNotFoundException("신청 내역을 찾을 수 없습니다: " + benefitId));

        if (benefit.getApprover() == null || !benefit.getApprover().getEmpId().equals(approverId)) {
            throw new IllegalStateException("해당 신청을 결재할 권한이 없습니다.");
        }

        if (!"APPROVED".equals(status) && !"REJECTED".equals(status)) {
            throw new IllegalArgumentException("잘못된 상태 값입니다: " + status);
        }

        benefit.setStatus(status);
        if ("APPROVED".equals(status)) {
            benefit.setPaymentDate(LocalDate.now());
        }

        benefitRepository.save(benefit);
    }

    // 특정 직원의 모든 복리후생 내역 조회
    @Transactional(readOnly = true)
    public List<BenefitResponseDTO> getBenefitsByEmployee(String empId) {
        return benefitRepository.findByEmployee_EmpIdOrderByRequestDateDesc(empId)
                .stream()
                .map(BenefitResponseDTO::new)
                .collect(Collectors.toList());
    }

    // 관리자 ID를 받아 해당 관리자의 결재 대기 목록을 조회하는 메서드
    @Transactional(readOnly = true)
    public List<BenefitResponseDTO> getPendingBenefitsForManager(String managerId) {
        return benefitRepository.findByApprover_EmpIdAndStatusOrderByRequestDateAsc(managerId, "PENDING")
                .stream()
                .map(BenefitResponseDTO::new)
                .collect(Collectors.toList());
    }

    // 프론트엔드에서 사용할 복리후생 종류 목록 조회 
    @Transactional(readOnly = true)
    public List<BenefitType> getAllBenefitTypes() {
        return benefitTypeRepository.findAll();
    }

    //  지급 가능한 (미지급&승인된) 복리후생 내역 조회 
    @Transactional(readOnly = true)
    public List<BenefitResponseDTO> getPayableBenefits(String empId) {
        return benefitRepository.findByEmployee_EmpIdAndStatusAndSalaryIsNull(empId, "APPROVED")
                .stream()
                .map(BenefitResponseDTO::new)
                .collect(Collectors.toList());
    }
}