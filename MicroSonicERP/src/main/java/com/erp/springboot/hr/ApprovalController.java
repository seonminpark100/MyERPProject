package com.erp.springboot.hr;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.erp.springboot.hr.dto.ApprovalTaskDTO;
import com.erp.springboot.hr.service.TransactionService;

@RestController
@RequestMapping("/api/approvals")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ApprovalController {

    private final TransactionService transactionService;

    public ApprovalController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    // 내가 결재해야 할 전표 목록 조회 API
    @GetMapping("/my-tasks")
    public ResponseEntity<List<ApprovalTaskDTO>> getMyApprovalTasks(Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        String currentUserId = authentication.getName();
        return ResponseEntity.ok(transactionService.findMyApprovalTasks(currentUserId));
    }

    // 전표 승인 API
    @PostMapping("/{slipId}/approve")
    public ResponseEntity<Void> approveTransaction(@PathVariable Long slipId, Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        String currentUserId = authentication.getName();
        transactionService.processApproval(currentUserId, slipId, true);
        return ResponseEntity.ok().build();
    }

    // 전표 반려 API
    @PostMapping("/{slipId}/reject")
    public ResponseEntity<Void> rejectTransaction(@PathVariable Long slipId, Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        String currentUserId = authentication.getName();
        transactionService.processApproval(currentUserId, slipId, false);
        return ResponseEntity.ok().build();
    }
}
