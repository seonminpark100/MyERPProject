package com.erp.springboot.hr.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.erp.springboot.hr.dto.MonthlyFinanceSummaryDTO;
import com.erp.springboot.hr.entity.ApprovalStatus;
import com.erp.springboot.hr.entity.TransactionItem;
import com.erp.springboot.hr.entity.TransactionSlip;
import com.erp.springboot.hr.repository.TransactionSlipRepository;

@Service
public class AccountingReportService {

    private final TransactionSlipRepository transactionSlipRepository;

    public AccountingReportService(TransactionSlipRepository transactionSlipRepository) {
        this.transactionSlipRepository = transactionSlipRepository;
    }

    @Transactional(readOnly = true)
    public MonthlyFinanceSummaryDTO getMonthlyFinanceSummary(int year, int month) {
        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        List<TransactionSlip> approvedSlips = transactionSlipRepository
                .findByStatusAndTransactionDateBetweenWithItems(ApprovalStatus.APPROVED, startDate, endDate);

        BigDecimal totalRevenue = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;
        BigDecimal totalPurchase = BigDecimal.ZERO;

        for (TransactionSlip slip : approvedSlips) {
            for (TransactionItem item : slip.getItems()) {
                BigDecimal credit = item.getCredit() == null ? BigDecimal.ZERO : item.getCredit();
                BigDecimal debit = item.getDebit() == null ? BigDecimal.ZERO : item.getDebit();
                String accountName = item.getAccountName() == null ? "" : item.getAccountName();

                if (accountName.contains("매출")) {
                    totalRevenue = totalRevenue.add(credit);
                } else if (accountName.contains("매입") || accountName.contains("원재료")) {
                    totalPurchase = totalPurchase.add(debit);
                } else if (accountName.contains("비용") || accountName.contains("급여") || accountName.contains("복리후생")) {
                    totalExpense = totalExpense.add(debit);
                }
            }
        }

        BigDecimal netIncome = totalRevenue.subtract(totalPurchase).subtract(totalExpense);

        return new MonthlyFinanceSummaryDTO(
                year,
                month,
                totalRevenue,
                totalExpense,
                totalPurchase,
                netIncome
        );
    }
}
