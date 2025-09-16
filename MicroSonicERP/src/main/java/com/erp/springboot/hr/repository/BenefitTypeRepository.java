package com.erp.springboot.hr.repository;

import com.erp.springboot.hr.entity.BenefitType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BenefitTypeRepository extends JpaRepository<BenefitType, Integer> {
    // 기본적인 CRUD(Create, Read, Update, Delete) 기능은 JpaRepository가 모두 제공합니다.
}