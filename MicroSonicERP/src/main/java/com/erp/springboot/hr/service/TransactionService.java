package com.erp.springboot.hr.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.erp.springboot.hr.dto.ApprovalTaskDTO;
import com.erp.springboot.hr.dto.DashboardSummaryDTO;
import com.erp.springboot.hr.dto.TransactionCreateDTO;
import com.erp.springboot.hr.dto.TransactionItemDTO;
import com.erp.springboot.hr.dto.TransactionStatusDTO;
import com.erp.springboot.hr.entity.ApprovalLine;
import com.erp.springboot.hr.entity.ApprovalStatus;
import com.erp.springboot.hr.entity.ApprovalType;
import com.erp.springboot.hr.entity.Employee;
import com.erp.springboot.hr.entity.TransactionItem;
import com.erp.springboot.hr.entity.TransactionSlip;
import com.erp.springboot.hr.repository.ApprovalLineRepository;
import com.erp.springboot.hr.repository.EmployeeRepository;
import com.erp.springboot.hr.repository.TransactionItemRepository;
import com.erp.springboot.hr.repository.TransactionSlipRepository;
import jakarta.persistence.EntityNotFoundException;
import java.util.Optional;

@Service
public class TransactionService {

    private final TransactionSlipRepository transactionSlipRepository;
    private final TransactionItemRepository transactionItemRepository;
    private final EmployeeRepository employeeRepository;
    private final ApprovalLineRepository approvalLineRepository;

    @Autowired
    public TransactionService(TransactionSlipRepository transactionSlipRepository, TransactionItemRepository transactionItemRepository, EmployeeRepository employeeRepository, ApprovalLineRepository approvalLineRepository) {
        this.transactionSlipRepository = transactionSlipRepository;
        this.transactionItemRepository = transactionItemRepository;
        this.employeeRepository = employeeRepository;
        this.approvalLineRepository = approvalLineRepository;
    }

    @Transactional
    public void createTransaction(TransactionCreateDTO transactionDTO, String authorId) {
        // 1. 전표 기본 정보 생성 및 저장
        BigDecimal totalDebit = transactionDTO.getItems().stream().map(TransactionItemDTO::getDebit).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalCredit = transactionDTO.getItems().stream().map(TransactionItemDTO::getCredit).reduce(BigDecimal.ZERO, BigDecimal::add);
        if (totalDebit.compareTo(totalCredit) != 0) {
            throw new IllegalArgumentException("차변과 대변의 합계가 일치하지 않습니다.");
        }
        TransactionSlip slip = new TransactionSlip();
        slip.setTransactionDate(transactionDTO.getTransactionDate());
        slip.setDescription(transactionDTO.getDescription());
        slip.setTotalAmount(totalDebit);
        slip.setStatus(ApprovalStatus.PENDING);
        Employee author = employeeRepository.findById(authorId).orElseThrow(() -> new IllegalArgumentException("작성자 정보가 없습니다."));
        slip.setAuthor(author);
        TransactionSlip savedSlip = transactionSlipRepository.save(slip);
        List<TransactionItem> items = transactionDTO.getItems().stream().map(itemDTO -> {
            TransactionItem item = new TransactionItem();
            item.setTransactionSlip(savedSlip);
            item.setAccountName(itemDTO.getAccountName());
            item.setDescription(itemDTO.getDescription());
            item.setDebit(itemDTO.getDebit());
            item.setCredit(itemDTO.getCredit());
            return item;
        }).collect(Collectors.toList());
        transactionItemRepository.saveAll(items);

        // 2. 결재선 생성 로직 수정: 순차적 결재를 위해 재정의
        List<ApprovalLine> lines = new ArrayList<>();
        int approvalOrder = 1;

        // 부서장을 첫 번째 결재자로 추가
        if (author.getDepartment() != null) {
            Optional<Employee> managerOpt = employeeRepository.findByDepartmentDeptCodeAndEmpPosition(author.getDepartment().getDeptCode(), "팀장");
            if (managerOpt.isPresent()) {
                Employee manager = managerOpt.get();
                if (!manager.getEmpId().equals(authorId)) {
                    ApprovalLine line = new ApprovalLine();
                    line.setTransactionSlip(savedSlip);
                    line.setApprover(manager);
                    line.setApprovalOrder(approvalOrder++);
                    line.setStatus(ApprovalStatus.PENDING); // 첫 결재자만 PENDING
                    line.setApprovalType(ApprovalType.APPROVER);
                    lines.add(line);
                }
            }
        }
        
        // ✅ 수정된 부분: 합의자(AGREER)를 먼저 추가
        if (transactionDTO.getAgreers() != null) {
            for (String agreerId : transactionDTO.getAgreers()) {
                Employee agreer = employeeRepository.findById(agreerId).orElseThrow(() -> new IllegalArgumentException("합의자 정보를 찾을 수 없습니다: " + agreerId));
                ApprovalLine line = new ApprovalLine();
                line.setTransactionSlip(savedSlip);
                line.setApprover(agreer);
                line.setApprovalOrder(approvalOrder++); // 합의자에게 순서 부여
                line.setStatus(ApprovalStatus.WAITING);
                line.setApprovalType(ApprovalType.AGREER);
                lines.add(line);
            }
        }
        
        // 추가 결재자(APPROVER)를 그 다음 순서로 추가
        if (transactionDTO.getApprovers() != null) {
            for (String approverId : transactionDTO.getApprovers()) {
                Employee approver = employeeRepository.findById(approverId).orElseThrow(() -> new IllegalArgumentException("결재자 정보를 찾을 수 없습니다: " + approverId));
                ApprovalLine line = new ApprovalLine();
                line.setTransactionSlip(savedSlip);
                line.setApprover(approver);
                line.setApprovalOrder(approvalOrder++);
                line.setStatus(ApprovalStatus.WAITING);
                line.setApprovalType(ApprovalType.APPROVER);
                lines.add(line);
            }
        }

        // 참조자(REFERRER) 추가
        if (transactionDTO.getReferrers() != null) {
            for (String referrerId : transactionDTO.getReferrers()) {
                Employee referrer = employeeRepository.findById(referrerId).orElseThrow(() -> new IllegalArgumentException("참조자 정보를 찾을 수 없습니다: " + referrerId));
                ApprovalLine line = new ApprovalLine();
                line.setTransactionSlip(savedSlip);
                line.setApprover(referrer);
                line.setApprovalOrder(999); // 순서 무관
                line.setStatus(ApprovalStatus.APPROVED);
                line.setApprovedAt(LocalDateTime.now());
                line.setApprovalType(ApprovalType.REFERRER);
                lines.add(line);
            }
        }
        
        approvalLineRepository.saveAll(lines);
    }
    
    @Transactional(readOnly = true)
    public List<TransactionStatusDTO> findMyTransactions(String authorId) {
        List<TransactionSlip> slips = transactionSlipRepository.findByAuthorIdWithDetails(authorId);
        return slips.stream().map(TransactionStatusDTO::new).collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<ApprovalTaskDTO> findMyApprovalTasks(String approverId) {
        return approvalLineRepository.findPendingApprovalsByApproverId(approverId)
                .stream()
                .map(approvalLine -> new ApprovalTaskDTO(approvalLine.getTransactionSlip()))
                .collect(Collectors.toList());
    }

    @Transactional
    public void processApproval(String approverId, Long slipId, boolean isApproved) {
        TransactionSlip slip = transactionSlipRepository.findByIdWithApprovalLines(slipId)
            .orElseThrow(() -> new EntityNotFoundException("전표를 찾을 수 없습니다."));

        ApprovalLine currentLine = slip.getApprovalLines().stream()
            .filter(al -> al.getApprover().getEmpId().equals(approverId) && al.getStatus() == ApprovalStatus.PENDING)
            .findFirst()
            .orElseThrow(() -> new IllegalStateException("결재할 수 있는 권한이 없거나 이미 처리된 전표입니다."));

        if (!isApproved) {
            // 반려 시 로직 (기존과 동일)
            currentLine.setStatus(ApprovalStatus.REJECTED);
            currentLine.setApprovedAt(LocalDateTime.now());
            slip.setStatus(ApprovalStatus.REJECTED);
            slip.getApprovalLines().stream()
                .filter(line -> line.getStatus() == ApprovalStatus.PENDING || line.getStatus() == ApprovalStatus.WAITING)
                .forEach(line -> line.setStatus(ApprovalStatus.REJECTED));
            return;
        }

        // 승인 시 로직
        currentLine.setStatus(ApprovalStatus.APPROVED);
        currentLine.setApprovedAt(LocalDateTime.now());

        // 다음 순서 결재자(APPROVER) 상태를 PENDING으로 변경
        if (currentLine.getApprovalType() == ApprovalType.APPROVER) {
            Optional<ApprovalLine> nextApprover = slip.getApprovalLines().stream()
                .filter(line -> line.getApprovalType() == ApprovalType.APPROVER && line.getApprovalOrder() == currentLine.getApprovalOrder() + 1)
                .findFirst();

            if (nextApprover.isPresent()) {
                // 다음 결재자가 있다면 PENDING으로 상태 변경
                nextApprover.get().setStatus(ApprovalStatus.PENDING);
            } else {
                // 마지막 결재자라면 모든 합의자를 PENDING으로 변경
                slip.getApprovalLines().stream()
                    .filter(line -> line.getApprovalType() == ApprovalType.AGREER)
                    .forEach(agreerLine -> agreerLine.setStatus(ApprovalStatus.PENDING));
            }
        }
        
        // 모든 결재자(APPROVER)와 합의자(AGREER)가 승인했는지 확인
        boolean allApproved = slip.getApprovalLines().stream()
            .filter(line -> line.getApprovalType() == ApprovalType.APPROVER || line.getApprovalType() == ApprovalType.AGREER)
            .allMatch(line -> line.getStatus() == ApprovalStatus.APPROVED);

        if (allApproved) {
            slip.setStatus(ApprovalStatus.APPROVED);
        }
    }
    
    @Transactional(readOnly = true)
    public List<ApprovalTaskDTO> findAllPendingTransactions() {
        return transactionSlipRepository.findByStatusOrderByTransactionDateDesc(ApprovalStatus.PENDING).stream()
                .map(ApprovalTaskDTO::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ApprovalTaskDTO> searchPendingTransactionsByDescription(String query) {
        if (query == null || query.trim().isEmpty()) {
            return new ArrayList<>();
        }
        return transactionSlipRepository.findPendingByDescriptionContaining(query)
                .stream()
                .map(ApprovalTaskDTO::new)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public void cancelTransaction(String authorId, Long slipId) {
        TransactionSlip slip = transactionSlipRepository.findByIdWithDetails(slipId)
                .orElseThrow(() -> new EntityNotFoundException("전표를 찾을 수 없습니다."));

        if (!slip.getAuthor().getEmpId().equals(authorId)) {
            throw new IllegalStateException("전표를 상신한 본인만 취소할 수 있습니다.");
        }

        if (slip.getStatus() != ApprovalStatus.PENDING && slip.getStatus() != ApprovalStatus.WAITING) {
            throw new IllegalStateException("결재가 진행 중이거나 이미 완료된 전표는 취소할 수 없습니다.");
        }

        slip.setStatus(ApprovalStatus.CANCELED);
        slip.getApprovalLines().forEach(line -> line.setStatus(ApprovalStatus.CANCELED));
        
        transactionSlipRepository.save(slip);
    }
    @Transactional(readOnly = true)
    public List<TransactionStatusDTO> findMyReferencedTransactions(String referrerId) {
        List<TransactionSlip> slips = transactionSlipRepository.findByReferrerId(referrerId);
        return slips.stream().map(TransactionStatusDTO::new).collect(Collectors.toList());
    }
    @Transactional(readOnly = true)
    public List<TransactionStatusDTO> findMyReferences(String referrerId) {
        List<ApprovalLine> referenceLines = approvalLineRepository.findWithTransactionSlipByApproverEmpIdAndApprovalType(referrerId, ApprovalType.REFERRER);
        
        // ApprovalLine 리스트에서 TransactionSlip 리스트를 추출하고 DTO로 변환
        return referenceLines.stream()
                             .map(ApprovalLine::getTransactionSlip)
                             .distinct() // 중복된 전표가 있을 경우 제거
                             .map(TransactionStatusDTO::new)
                             .collect(Collectors.toList());
    }
    @Transactional(readOnly = true)
    public DashboardSummaryDTO getDashboardSummary(String empId) {
        long pendingApprovals = approvalLineRepository.countByApprover_EmpIdAndStatusAndApprovalType(
            empId, ApprovalStatus.PENDING, ApprovalType.APPROVER);
        
        long mySubmissions = transactionSlipRepository.countByAuthor_EmpId(empId);
        
        long myReferences = approvalLineRepository.countByApprover_EmpIdAndApprovalType(
            empId, ApprovalType.REFERRER);

        return new DashboardSummaryDTO(pendingApprovals, mySubmissions, myReferences);
    }   
}
