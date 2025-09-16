package com.erp.springboot.hr.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.erp.springboot.hr.entity.ApprovalLine;
import com.erp.springboot.hr.entity.ApprovalStatus;
import com.erp.springboot.hr.entity.ApprovalType;

@Repository
public interface ApprovalLineRepository extends JpaRepository<ApprovalLine, Long> {
	
	@Query("SELECT al FROM ApprovalLine al JOIN FETCH al.transactionSlip ts JOIN FETCH ts.author JOIN FETCH ts.items WHERE al.approver.empId = :approverId AND al.status = 'PENDING'")
    List<ApprovalLine> findPendingApprovalsByApproverId(@Param("approverId") String approverId);
	
	@Query("SELECT al FROM ApprovalLine al JOIN FETCH al.transactionSlip ts JOIN FETCH ts.author WHERE al.approver.empId = :empId AND al.approvalType = :type ORDER BY ts.transactionDate DESC")
    List<ApprovalLine> findWithTransactionSlipByApproverEmpIdAndApprovalType(@Param("empId") String empId, @Param("type") ApprovalType type);
	
	 long countByApprover_EmpIdAndStatusAndApprovalType(String empId, ApprovalStatus status, ApprovalType type);
	 long countByApprover_EmpIdAndApprovalType(String empId, ApprovalType type);
}

