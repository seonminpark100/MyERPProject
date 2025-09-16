package com.erp.springboot.hr.entity;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Data
@Table(name = "EMPLOYEES")
@ToString(exclude = "department")
@EqualsAndHashCode(exclude = "department")
public class Employee {

    @Id
    @Column(name = "emp_id", length = 50)
    private String empId;

    @Column(name = "emp_pw", length = 100, nullable = false)
    @JsonIgnore
    private String empPw;

    @Column(name = "emp_name", length = 50, nullable = false)
    private String empName;

    @Column(name = "emp_phone", length = 50, nullable = false) 
    private String empPhone;

    @Column(name = "emp_email", length = 100, nullable = false) 
    private String empEmail;

    @Column(name = "emp_role", length = 100, nullable = false) 
    private String empRole;

    @Column(name = "emp_position", length = 50, nullable = false) 
    private String empPosition;

    @Column(name = "emp_joindate", nullable = false)
    private LocalDate empJoindate;
    
    @Column(name = "emp_addr", length = 100)
    private String empAddr;

    @Column(name = "enable", columnDefinition = "tinyint(1) default 1")
    private int enable;
    
    @Column(name = "annual_salary")
    private Integer annualSalary;
    
    @Column(name = "dept_code", insertable = false, updatable = false)
    private String deptCode;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dept_code", nullable = false)
    @JsonBackReference
    private Department department;
}