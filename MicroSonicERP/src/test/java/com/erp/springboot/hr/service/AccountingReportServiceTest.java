package com.erp.springboot.hr.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.erp.springboot.hr.dto.MonthlyFinanceSummaryDTO;
import com.erp.springboot.hr.entity.ApprovalStatus;
import com.erp.springboot.hr.entity.TransactionItem;
import com.erp.springboot.hr.entity.TransactionSlip;
import com.erp.springboot.hr.repository.TransactionSlipRepository;

@ExtendWith(MockitoExtension.class)
class AccountingReportServiceTest {

    @Mock
    private TransactionSlipRepository transactionSlipRepository;

    @InjectMocks
    private AccountingReportService accountingReportService;

    @Test
    void getMonthlyFinanceSummaryAggregatesRevenuePurchaseAndExpense() {
        TransactionItem revenue = new TransactionItem();
        revenue.setAccountName("상품 매출");
        revenue.setCredit(new BigDecimal("300000"));

        TransactionItem purchase = new TransactionItem();
        purchase.setAccountName("원재료 매입");
        purchase.setDebit(new BigDecimal("100000"));

        TransactionItem expense = new TransactionItem();
        expense.setAccountName("복리후생 비용");
        expense.setDebit(new BigDecimal("50000"));

        TransactionSlip slip = new TransactionSlip();
        slip.setStatus(ApprovalStatus.APPROVED);
        slip.setTransactionDate(LocalDate.of(2026, 3, 15));
        slip.getItems().addAll(List.of(revenue, purchase, expense));

        when(transactionSlipRepository.findByStatusAndTransactionDateBetweenWithItems(
                eq(ApprovalStatus.APPROVED), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(slip));

        MonthlyFinanceSummaryDTO result = accountingReportService.getMonthlyFinanceSummary(2026, 3);

        assertThat(result.getTotalRevenue()).isEqualByComparingTo("300000");
        assertThat(result.getTotalPurchase()).isEqualByComparingTo("100000");
        assertThat(result.getTotalExpense()).isEqualByComparingTo("50000");
        assertThat(result.getNetIncome()).isEqualByComparingTo("150000");
    }
}