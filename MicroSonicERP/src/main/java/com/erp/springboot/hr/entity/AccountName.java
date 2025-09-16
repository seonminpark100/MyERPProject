package com.erp.springboot.hr.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;


@Entity
@Table(name = "ACCOUNT_NAMES")
@Data
@NoArgsConstructor
public class AccountName {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long accountNameId;

    @Column(name = "account_name", nullable = false, unique = true)
    private String accountName;
}
