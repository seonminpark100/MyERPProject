// BenefitType.java

package com.erp.springboot.hr.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "benefit_types")
public class BenefitType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "type_id")
    private Integer typeId;

    @Column(name = "type_name", nullable = false, unique = true, length = 100)
    private String typeName;

    @Column(name = "is_taxable", nullable = false, length = 1)
    private String isTaxable;

    @Column(name = "standard_amount", nullable = false)
    private Long standardAmount;
}