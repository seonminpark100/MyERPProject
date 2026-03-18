package com.erp.springboot.hr.repository;

import com.erp.springboot.hr.entity.ApprovalStatus;
import com.erp.springboot.hr.entity.TransactionSlip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionSlipRepository extends JpaRepository<TransactionSlip, Long> {

	long countByStatus(ApprovalStatus status);

    long countByStatusAndAuthor_EmpId(ApprovalStatus status, String empId);
    
    //  ID로 전표를 조회할 때, N+1 문제 방지를 위해 결재선 정보를 함께 fetch join 합니다. processApproval 메서드에서 사용됩니다.
    @Query("SELECT ts FROM TransactionSlip ts JOIN FETCH ts.approvalLines WHERE ts.id = :id")
    Optional<TransactionSlip> findByIdWithApprovalLines(@Param("id") Long id);

     // 특정 상태(status)의 모든 전표를 거래일자 최신순으로 조회합니다. findAllPendingTransactions 메서드에서 사용됩니다.
    List<TransactionSlip> findByStatusOrderByTransactionDateDesc(ApprovalStatus status);
    
     // 'PENDING' 상태인 전표 중에서 적요(description) 내용으로 검색합니다. 참조 문서 검색 기능에서 사용됩니다.
    @Query("SELECT ts FROM TransactionSlip ts WHERE ts.status = 'PENDING' AND ts.description LIKE %:query%")
    List<TransactionSlip> findPendingByDescriptionContaining(@Param("query") String query);

     //  작성자 ID로 전표와 관련 결재선, 결재자 정보를 함께 조회합니다.
    @Query("SELECT DISTINCT ts FROM TransactionSlip ts " +
           "LEFT JOIN FETCH ts.approvalLines al " +
           "LEFT JOIN FETCH al.approver " +
           "WHERE ts.author.id = :authorId " +
           "ORDER BY ts.transactionDate DESC")
    List<TransactionSlip> findByAuthorIdWithDetails(@Param("authorId") String authorId);

     // 'PENDING' 상태인 모든 전표를 작성자, 항목 정보와 함께 조회합니다.
    @Query("SELECT ts FROM TransactionSlip ts JOIN FETCH ts.author JOIN FETCH ts.items WHERE ts.status = 'PENDING' ORDER BY ts.id DESC")
    List<TransactionSlip> findAllPendingWithDetails();

    // 상신 취소 로직에서 사용하기 위해, 전표와 작성자, 결재선 정보를 함께 조회합니다.
    @Query("SELECT ts FROM TransactionSlip ts " +
           "JOIN FETCH ts.author " +
           "LEFT JOIN FETCH ts.approvalLines al " +
           "WHERE ts.id = :id")
    Optional<TransactionSlip> findByIdWithDetails(@Param("id") Long id);
    
    // 참조자로 지정된 전표를 조회하는 쿼리 추가
    @Query("SELECT ts FROM TransactionSlip ts " +
           "LEFT JOIN ts.approvalLines al " +
           "WHERE al.approver.empId = :referrerId AND al.approvalType = 'REFERRER' " +
           "ORDER BY ts.transactionDate DESC")
    List<TransactionSlip> findByReferrerId(@Param("referrerId") String referrerId);
    
    long countByAuthor_EmpId(String empId);
    
    @Query("SELECT DISTINCT ts FROM TransactionSlip ts LEFT JOIN FETCH ts.items WHERE ts.status = :status AND ts.transactionDate BETWEEN :startDate AND :endDate")
    List<TransactionSlip> findByStatusAndTransactionDateBetweenWithItems(@Param("status") ApprovalStatus status, @Param("startDate") java.time.LocalDate startDate, @Param("endDate") java.time.LocalDate endDate);
}
