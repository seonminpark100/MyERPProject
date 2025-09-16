package com.erp.springboot.hr;

import com.erp.springboot.hr.dto.EmployeeDTO;
import com.erp.springboot.hr.service.OrganizationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class EmployeeController {

    private final OrganizationService organizationService;

    @Autowired
    public EmployeeController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }


    @GetMapping("/employees")
    public ResponseEntity<List<EmployeeDTO>> getAllEmployees() {
        List<EmployeeDTO> employees = organizationService.getAllEmployeesWithDepartments();
        return ResponseEntity.ok(employees);
    }
}
