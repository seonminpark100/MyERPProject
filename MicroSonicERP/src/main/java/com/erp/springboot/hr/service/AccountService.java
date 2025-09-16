package com.erp.springboot.hr.service;

import com.erp.springboot.hr.entity.AccountName;
import com.erp.springboot.hr.repository.AccountNameRepository;
import org.springframework.stereotype.Service;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 계정과목 관련 비즈니스 로직을 처리하는 서비스 클래스.
 */
@Service
public class AccountService {

    private final AccountNameRepository accountNameRepository;

    public AccountService(AccountNameRepository accountNameRepository) {
        this.accountNameRepository = accountNameRepository;
    }

    /**
     * 데이터베이스에서 모든 계정과목 이름을 가져와 문자열 리스트로 반환합니다.
     *
     * @return 이름순으로 정렬된 계정과목 이름 리스트
     */
    public List<String> getAllAccountNames() {
        List<AccountName> accountNames = accountNameRepository.findAllByAccountNameIsNotNullOrderByAccountNameAsc();
        
        // 데이터베이스에서 조회한 결과가 null인 경우 빈 리스트를 반환합니다.
        if (accountNames == null || accountNames.isEmpty()) {
            return Collections.emptyList();
        }

        return accountNames.stream()
                .map(AccountName::getAccountName)
                .collect(Collectors.toList());
    }
}
