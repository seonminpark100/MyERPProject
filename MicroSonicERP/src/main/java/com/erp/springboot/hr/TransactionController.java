package com.erp.springboot.hr;

import com.erp.springboot.hr.dto.ApprovalTaskDTO;
import com.erp.springboot.hr.dto.TransactionCreateDTO;
import com.erp.springboot.hr.dto.TransactionStatusDTO;
import com.erp.springboot.hr.service.TransactionService;

import jakarta.persistence.EntityNotFoundException;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounting")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    // 전표 생성 API 
    @PostMapping("/transactions")
    public ResponseEntity<Void> createTransaction(@RequestBody TransactionCreateDTO transactionDTO, Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        transactionService.createTransaction(transactionDTO, userDetails.getUsername());
        return ResponseEntity.ok().build();
    }

    // 내가 상신한 문서 조회 API 
    @GetMapping("/transactions/my-submissions")
    public ResponseEntity<List<TransactionStatusDTO>> getMyTransactions(Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        List<TransactionStatusDTO> myTransactions = transactionService.findMyTransactions(userDetails.getUsername());
        return ResponseEntity.ok(myTransactions);
    }

    // 결재 진행 중인 문서를 '적요' 내용으로 검색하는 API
    @GetMapping("/transactions/pending-search")
    public ResponseEntity<List<ApprovalTaskDTO>> searchPendingTransactions(@RequestParam(name = "query", defaultValue = "") String query) {
        List<ApprovalTaskDTO> results = transactionService.searchPendingTransactionsByDescription(query);
        return ResponseEntity.ok(results);
    }
    // 상신 취소 API
    @PutMapping("/transactions/{slipId}/cancel")
    public ResponseEntity<Void> cancelTransaction(@PathVariable Long slipId, Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        try {
            transactionService.cancelTransaction(userDetails.getUsername(), slipId);
            return ResponseEntity.ok().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    // 내가 참조자로 지정된 문서 조회 API
    @GetMapping("/transactions/my-references")
    public ResponseEntity<List<TransactionStatusDTO>> getMyReferences(Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        List<TransactionStatusDTO> myReferences = transactionService.findMyReferences(userDetails.getUsername());
        return ResponseEntity.ok(myReferences);
    }
}