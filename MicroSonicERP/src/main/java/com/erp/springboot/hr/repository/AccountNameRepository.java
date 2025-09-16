package com.erp.springboot.hr.repository;

import com.erp.springboot.hr.entity.AccountName;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AccountNameRepository extends JpaRepository<AccountName, Long> {
    /* account_name 컬럼의 값이 null이 아닌 모든 계정과목을 이름(accountName)을 기준으로 오름차순 정렬하여 조회합니다.*/
    List<AccountName> findAllByAccountNameIsNotNullOrderByAccountNameAsc();
}
