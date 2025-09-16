package com.erp.springboot.hr.entity;

public enum ApprovalStatus {
    PENDING,    // 결재 진행중 (내 차례)
    APPROVED,   // 승인
    REJECTED,   // 반려
    WAITING,    // 대기 (내 차례 아님)
    CANCELED    // 상신 취소
}
