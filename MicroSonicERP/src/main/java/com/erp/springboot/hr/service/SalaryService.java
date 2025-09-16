package com.erp.springboot.hr.service;

import com.erp.springboot.hr.dto.OvertimeResponseDTO;
import com.erp.springboot.hr.dto.PayslipDetailDTO;
import com.erp.springboot.hr.dto.SalaryCreateRequestDTO;
import com.erp.springboot.hr.entity.*;
import com.erp.springboot.hr.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SalaryService {

    private final SalariesRepository salariesRepository;
    private final AllowancesRepository allowancesRepository;
    private final EmailService emailService;
    private final EmployeeRepository employeeRepository;
    private final TaxBracketRepository taxBracketRepository;
    private final AttendanceService attendanceService;
    private final BenefitRepository benefitRepository;

    @Transactional
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public String createPayslip(SalaryCreateRequestDTO requestDto) {
        Employee employee = employeeRepository.findById(requestDto.getEmpId())
                .orElseThrow(() -> new EntityNotFoundException("직원 정보를 찾을 수 없습니다. empId: " + requestDto.getEmpId()));

        YearMonth paymentYearMonth = YearMonth.parse(requestDto.getPaymentYearMonth());

        // 1. 자동 계산 항목 추가 (연장근로수당)
        OvertimeResponseDTO overtimeData = attendanceService.calculateOvertimeForMonth(requestDto.getEmpId(), paymentYearMonth);
        if (overtimeData != null && overtimeData.getOvertimePay().compareTo(BigDecimal.ZERO) > 0) {
            requestDto.getAllowances().removeIf(item -> "연장근로수당".equals(item.getItemName()));
            SalaryCreateRequestDTO.AllowanceItemDTO overtimeAllowance = new SalaryCreateRequestDTO.AllowanceItemDTO();
            overtimeAllowance.setItemName("연장근로수당");
            overtimeAllowance.setAmount(overtimeData.getOvertimePay().longValue());
            overtimeAllowance.setIsTaxable("Y");
            requestDto.getAllowances().add(overtimeAllowance);
        }

        // 2. 자동 계산 항목 추가 (복리후생비)
        List<Benefit> payableBenefits = benefitRepository.findByEmployee_EmpIdAndStatusAndSalaryIsNull(employee.getEmpId(), "APPROVED");
        for (Benefit benefit : payableBenefits) {
            SalaryCreateRequestDTO.AllowanceItemDTO benefitAllowance = new SalaryCreateRequestDTO.AllowanceItemDTO();
            benefitAllowance.setItemName(benefit.getBenefitType().getTypeName());
            benefitAllowance.setAmount(benefit.getAmount());
            benefitAllowance.setIsTaxable(benefit.getBenefitType().getIsTaxable());
            requestDto.getAllowances().add(benefitAllowance);
        }

        // 3. 소득세 최종 계산
        if (employee.getAnnualSalary() != null && employee.getAnnualSalary() > 0) {
            BigDecimal monthlyTaxableIncome = requestDto.getAllowances().stream()
                .filter(item -> "Y".equals(item.getIsTaxable()))
                .map(item -> BigDecimal.valueOf(item.getAmount()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

            long annualTaxableIncome = monthlyTaxableIncome.multiply(BigDecimal.valueOf(12)).longValue();

            TaxBracket taxBracket = taxBracketRepository.findBracketByAnnualSalary(annualTaxableIncome)
                .orElseThrow(() -> new RuntimeException("해당 연봉에 대한 소득세 구간을 찾을 수 없습니다."));

            BigDecimal annualDeduction = BigDecimal.valueOf(taxBracket.getDeductionAmount());
            BigDecimal monthlyDeduction = annualDeduction.divide(BigDecimal.valueOf(12), 0, RoundingMode.FLOOR);
            BigDecimal incomeTax = monthlyTaxableIncome.multiply(BigDecimal.valueOf(taxBracket.getTaxRate())).subtract(monthlyDeduction);

            if (incomeTax.compareTo(BigDecimal.ZERO) >= 0) {
                requestDto.getDeductions().removeIf(item -> "소득세".equals(item.getItemName()));
                SalaryCreateRequestDTO.AllowanceItemDTO taxItem = new SalaryCreateRequestDTO.AllowanceItemDTO();
                taxItem.setItemName("소득세");
                taxItem.setAmount(incomeTax.longValue());
                taxItem.setIsTaxable("N");
                requestDto.getDeductions().add(taxItem);
            }
        }

        // 4. 최종 급여 계산 및 Salaries 엔티티 생성/저장
        BigDecimal totalAllowance = calculateTotal(requestDto.getAllowances());
        BigDecimal totalDeduction = calculateTotal(requestDto.getDeductions());
        BigDecimal netPay = totalAllowance.subtract(totalDeduction);

        Salaries salary = new Salaries();
        String salaryCode = "SAL-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        salary.setSalaryCode(salaryCode);
        salary.setEmpId(requestDto.getEmpId());
        salary.setPaymentYearMonth(requestDto.getPaymentYearMonth());
        salary.setSalaryPaymentDate(LocalDate.now());
        salary.setSalaryTotalAmount(totalAllowance);
        salary.setTotalDeduction(totalDeduction);
        salary.setSalaryNetPay(netPay);
        salary.setStatus("PENDING");

        // 5. Salaries 엔티티를 가장 먼저 저장
        salariesRepository.saveAndFlush(salary);

        // 6. 처리된 복리후생 건에 현재 급여 코드를 기록
        payableBenefits.forEach(benefit -> {
            benefit.setSalary(salary);
            benefitRepository.save(benefit);
        });

        // 7. 모든 지급/공제 항목 저장
        List<Allowances> itemsToSave = new ArrayList<>();
        if (requestDto.getAllowances() != null) {
            requestDto.getAllowances().forEach(itemDto -> itemsToSave.add(createAllowanceEntity(salary, "지급", itemDto)));
        }
        if (requestDto.getDeductions() != null) {
            requestDto.getDeductions().forEach(itemDto -> itemsToSave.add(createAllowanceEntity(salary, "공제", itemDto)));
        }
        if (!itemsToSave.isEmpty()) {
            allowancesRepository.saveAll(itemsToSave);
        }
        return salary.getSalaryCode();
    }
    
    // ⭐ 올바른 급여 명세서 삭제 메서드 (하나만 존재) ⭐
    @Transactional
    public void deletePayslip(String salaryCode) {
        // 1. 해당 급여 명세서에 연결된 복리후생 내역의 salary_code를 NULL로 초기화
        List<Benefit> benefits = benefitRepository.findBySalary_SalaryCode(salaryCode);
        benefits.forEach(benefit -> {
            benefit.setSalary(null);
            benefitRepository.save(benefit);
        });

        // 2. 급여 명세서에 연결된 Allowances 항목들 삭제
        allowancesRepository.deleteBySalary_SalaryCode(salaryCode);

        // 3. 최종적으로 급여 명세서 엔티티 삭제
        salariesRepository.deleteById(salaryCode);
    }
    
    @Transactional
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public Map<String, List<String>> batchCreateNewPayslips(List<String> salaryCodes, String newYearMonth) {
        List<Salaries> existingPayslips = salariesRepository.findAllById(salaryCodes);
        List<String> createdPayslipCodes = new ArrayList<>();
        List<String> manualProcessCodes = new ArrayList<>();

        for (Salaries payslip : existingPayslips) {
            try {
                List<Allowances> existingItems = allowancesRepository.findBySalary_SalaryCode(payslip.getSalaryCode());
                SalaryCreateRequestDTO newRequest = new SalaryCreateRequestDTO();
                newRequest.setEmpId(payslip.getEmpId());
                newRequest.setPaymentYearMonth(newYearMonth);

                List<SalaryCreateRequestDTO.AllowanceItemDTO> newAllowances = existingItems.stream()
                    .filter(item -> "지급".equals(item.getItemType()))
                    .filter(item -> !item.getItemName().equals("연장근로수당") && benefitRepository.findByEmployee_EmpIdAndStatusAndSalaryIsNull(payslip.getEmpId(), "APPROVED").stream().noneMatch(b -> b.getBenefitType().getTypeName().equals(item.getItemName())))
                    .map(this::convertAllowanceToDto)
                    .collect(Collectors.toList());

                List<SalaryCreateRequestDTO.AllowanceItemDTO> newDeductions = existingItems.stream()
                    .filter(item -> "공제".equals(item.getItemType()))
                    .filter(item -> !item.getItemName().equals("소득세"))
                    .map(this::convertAllowanceToDto)
                    .collect(Collectors.toList());

                newRequest.setAllowances(newAllowances);
                newRequest.setDeductions(newDeductions);

                String newSalaryCode = createPayslip(newRequest);
                createdPayslipCodes.add(newSalaryCode);
            } catch (Exception e) {
                manualProcessCodes.add(payslip.getSalaryCode());
                System.err.println("급여 자동 생성 중 오류 발생 (" + payslip.getSalaryCode() + "): " + e.getMessage());
            }
        }

        Map<String, List<String>> result = new HashMap<>();
        result.put("created", createdPayslipCodes);
        result.put("manual_processing_required", manualProcessCodes);
        return result;
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public PayslipDetailDTO getPayslip(String salaryCode) {
        Salaries salary = salariesRepository.findById(salaryCode)
                .orElseThrow(() -> new EntityNotFoundException("급여 정보를 찾을 수 없습니다. salaryCode: " + salaryCode));
        List<Allowances> items = allowancesRepository.findBySalary_SalaryCode(salaryCode);
        Employee employee = employeeRepository.findById(salary.getEmpId())
                .orElseThrow(() -> new EntityNotFoundException("직원 정보를 찾을 수 없습니다. empId: " + salary.getEmpId()));
        return convertToPayslipDetailDTO(salary, items, employee);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public List<PayslipDetailDTO> getPendingPayslips() {
        List<Salaries> pendingSalaries = salariesRepository.findByStatus("PENDING");
        if (pendingSalaries.isEmpty()) {
            return new ArrayList<>();
        }
        List<String> empIds = pendingSalaries.stream().map(Salaries::getEmpId).collect(Collectors.toList());
        Map<String, Employee> employeeMap = employeeRepository.findAllById(empIds).stream()
                .collect(Collectors.toMap(Employee::getEmpId, emp -> emp));

        return pendingSalaries.stream()
                .map(salary -> {
                    List<Allowances> items = allowancesRepository.findBySalary_SalaryCode(salary.getSalaryCode());
                    Employee employee = employeeMap.get(salary.getEmpId());
                    return convertToPayslipDetailDTO(salary, items, employee);
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public List<PayslipDetailDTO> getAllPayslips() {
        List<Salaries> allSalaries = salariesRepository.findAll();
        if (allSalaries.isEmpty()) {
            return new ArrayList<>();
        }
        List<String> empIds = allSalaries.stream().map(Salaries::getEmpId).collect(Collectors.toList());
        Map<String, Employee> employeeMap = employeeRepository.findAllById(empIds).stream()
                .collect(Collectors.toMap(Employee::getEmpId, emp -> emp));

        return allSalaries.stream()
                .map(salary -> {
                    List<Allowances> items = allowancesRepository.findBySalary_SalaryCode(salary.getSalaryCode());
                    Employee employee = employeeMap.get(salary.getEmpId());
                    return convertToPayslipDetailDTO(salary, items, employee);
                })
                .collect(Collectors.toList());
    }

    @Transactional
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public void processBatchPayslips(List<String> salaryCodes) {
        List<Salaries> salariesToProcess = salariesRepository.findAllById(salaryCodes);
        salariesToProcess.forEach(salary -> {
            if ("PENDING".equals(salary.getStatus())) {
                salary.setStatus("PAID");
            }
        });
        salariesRepository.saveAll(salariesToProcess);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public void sendPayslipByEmail(String salaryCode) {
        PayslipDetailDTO payslip = getPayslip(salaryCode);

        Employee employee = employeeRepository.findById(payslip.getEmpId())
                .orElseThrow(() -> new EntityNotFoundException("직원 정보를 찾을 수 없습니다. empId: " + payslip.getEmpId()));

        String toEmail = employee.getEmpEmail();
        String subject = "[마이크로소닉 ERP] " + payslip.getPaymentYearMonth() + " 급여 명세서 안내";

        try {
            String htmlContent = emailService.createPayslipHtml(payslip);
            emailService.sendHtmlEmail(toEmail, subject, htmlContent);
        } catch (Exception e) {
            System.err.println("급여 명세서 메일 발송 실패: " + e.getMessage());
            throw new RuntimeException("메일 발송에 실패했습니다.");
        }
    }

    private BigDecimal calculateTotal(List<SalaryCreateRequestDTO.AllowanceItemDTO> items) {
        if (items == null) return BigDecimal.ZERO;
        return items.stream()
                .map(item -> BigDecimal.valueOf(item.getAmount()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private SalaryCreateRequestDTO.AllowanceItemDTO convertAllowanceToDto(Allowances item) {
        SalaryCreateRequestDTO.AllowanceItemDTO dto = new SalaryCreateRequestDTO.AllowanceItemDTO();
        dto.setItemName(item.getItemName());
        dto.setAmount(item.getAmount().longValue());
        dto.setIsTaxable(item.getIsTaxable() != null ? (item.getIsTaxable() ? "Y" : "N") : "N");
        return dto;
    }

    private Allowances createAllowanceEntity(Salaries salary, String type, SalaryCreateRequestDTO.AllowanceItemDTO dto) {
        Allowances allowance = new Allowances();
        allowance.setItemId("ITEM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        allowance.setSalary(salary);
        allowance.setItemType(type);
        allowance.setItemName(dto.getItemName());
        allowance.setAmount(BigDecimal.valueOf(dto.getAmount()));
        allowance.setIsTaxable("Y".equalsIgnoreCase(dto.getIsTaxable()));
        
        return allowance;
    }

    private PayslipDetailDTO convertToPayslipDetailDTO(Salaries salary, List<Allowances> items, Employee employee) {
        List<PayslipDetailDTO.PayslipItemDto> itemDtos = items.stream()
                .map(item -> {
                    PayslipDetailDTO.PayslipItemDto dto = new PayslipDetailDTO.PayslipItemDto();
                    dto.setItemType(item.getItemType());
                    dto.setItemName(item.getItemName());
                    dto.setAmount(item.getAmount());
                    return dto;
                })
                .collect(Collectors.toList());

        List<PayslipDetailDTO.CalculationBasisDto> calculationBases = createCalculationBases(items);

        PayslipDetailDTO detailDto = new PayslipDetailDTO();
        detailDto.setSalaryCode(salary.getSalaryCode());
        detailDto.setEmpId(salary.getEmpId());
        detailDto.setEmployeeName(employee != null ? employee.getEmpName() : "N/A");
        detailDto.setPaymentYearMonth(salary.getPaymentYearMonth());
        detailDto.setSalaryPaymentDate(salary.getSalaryPaymentDate());
        detailDto.setSalaryTotalAmount(salary.getSalaryTotalAmount());
        detailDto.setTotalDeduction(salary.getTotalDeduction());
        detailDto.setNetPay(salary.getSalaryNetPay());
        detailDto.setItems(itemDtos);
        detailDto.setCalculationBases(calculationBases);

        return detailDto;
    }

    private List<PayslipDetailDTO.CalculationBasisDto> createCalculationBases(List<Allowances> items) {
        List<PayslipDetailDTO.CalculationBasisDto> bases = new ArrayList<>();
        items.stream()
            .filter(item -> "연장근로수당".equals(item.getItemName()))
            .findFirst()
            .ifPresent(item -> {
                PayslipDetailDTO.CalculationBasisDto basis = new PayslipDetailDTO.CalculationBasisDto();
                basis.setItemName("연장근로수당");
                basis.setCalculationFormula("연장근로시간 x 통상시급 x 1.5");
                basis.setCalculatedAmount(item.getAmount());
                bases.add(basis);
            });
        return bases;
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_HR')")
    public PayslipDetailDTO getLatestPayslipDetails(String empId) {
        Salaries latestSalary = salariesRepository.findFirstByEmpIdOrderBySalaryPaymentDateDesc(empId)
                .orElseThrow(() -> new EntityNotFoundException("해당 직원의 이전 급여 내역이 없습니다."));

        return getPayslip(latestSalary.getSalaryCode());
    }

    @Transactional(readOnly = true)
    public TaxBracket getTaxBracketForSalary(long annualSalary) {
        return taxBracketRepository.findBracketByAnnualSalary(annualSalary)
                .orElseThrow(() -> new RuntimeException("해당 연봉에 대한 소득세 구간을 찾을 수 없습니다."));
    }
}