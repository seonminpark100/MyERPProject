package com.erp.springboot.hr;

import com.erp.springboot.hr.dto.*;
import com.erp.springboot.hr.entity.Department;
import com.erp.springboot.hr.entity.Employee;
import com.erp.springboot.hr.service.EmailService;
import com.erp.springboot.hr.service.OrganizationService;
import jakarta.mail.MessagingException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/organization")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class OrganizationController {

    private final OrganizationService organizationService;
    private final EmailService emailService;

    public OrganizationController(OrganizationService organizationService, EmailService emailService) {
        this.organizationService = organizationService;
        this.emailService = emailService;
    }

    // 1. 모든 부서 목록(계층 구조) 조회
    @GetMapping("/departments")
    public ResponseEntity<List<DepartmentDTO>> getDepartmentHierarchy() {
        List<DepartmentDTO> departments = organizationService.getDepartmentHierarchy();
        return ResponseEntity.ok(departments);
    }

    // 2. 특정 부서 정보 조회
    @GetMapping("/departments/{deptCode}")
    public ResponseEntity<DepartmentDTO> getDepartmentWithEmployees(@PathVariable("deptCode") String deptCode) {
        return organizationService.getDepartmentWithEmployees(deptCode)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // 3. 특정 부서에 속한 모든 사원 목록 조회
    @GetMapping("/departments/{deptCode}/employees")
    public ResponseEntity<List<EmployeeDTO>> getEmployeesByDepartmentCode(@PathVariable("deptCode") String deptCode) {
        List<EmployeeDTO> employees = organizationService.getEmployeesByDepartmentCode(deptCode);
        return ResponseEntity.ok(employees);
    }

    // 4. 모든 사원 목록 조회
    @GetMapping("/employees")
    public ResponseEntity<List<EmployeeDTO>> getAllEmployees() {
        List<EmployeeDTO> employees = organizationService.getAllEmployeesWithDepartments();
        return ResponseEntity.ok(employees);
    }

    // 5. 새로운 부서 추가
    @PostMapping("/departments")
    public ResponseEntity<Department> createDepartment(@RequestBody Department department) {
        Department newDepartment = organizationService.saveDepartment(department);
        return ResponseEntity.ok(newDepartment);
    }
    
    // 6. 새로운 사원 추가
    @PostMapping(value = "/employees", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Employee> createEmployee(@RequestBody EmployeeCreateDTO employeeDTO) {
        Employee newEmployee = organizationService.saveEmployee(employeeDTO);
        return ResponseEntity.ok(newEmployee);
    }
    
    // 7. 특정 사원 정보 조회 
    @GetMapping("/employees/{empId}") 
    public ResponseEntity<EmployeeDTO> getEmployeeById(@PathVariable("empId") String empId) {
        return organizationService.getEmployeeById(empId)
                       .map(ResponseEntity::ok)
                       .orElseGet(() -> ResponseEntity.notFound().build());
    }
    
    // 8. 특정 사원 정보 삭제
    @DeleteMapping("/employees/{empId}") 
    public ResponseEntity<Void> deleteEmployee(@PathVariable("empId") String empId) {
        try {
            organizationService.deleteEmployee(empId);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // 9. 사원 비밀번호 변경 
    @PostMapping("/employees/password")
    public ResponseEntity<String> updateEmployeePassword(@RequestBody Map<String, String> request) {
        String empId = request.get("empId");
        String newPassword = request.get("newPassword");

        if (empId == null || newPassword == null || empId.isEmpty() || newPassword.isEmpty()) {
            return ResponseEntity.badRequest().body("사원 ID와 새 비밀번호를 제공해야 합니다.");
        }

        boolean isUpdated = organizationService.updateEmployeePassword(empId, newPassword);

        if (isUpdated) {
            return ResponseEntity.ok("비밀번호가 성공적으로 업데이트되었습니다.");
        } else {
            return ResponseEntity.notFound().build();
        }
    }
    
    // 10. 현재 로그인된 사용자 정보 조회 (기본 정보)
    @GetMapping("/employees/me")
    public ResponseEntity<EmployeeDTO> getLoggedInEmployee(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String currentUserId = organizationService.getEmployeeIdByUsername(authentication.getName());
        return organizationService.getEmployeeById(currentUserId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // 11. 첨부파일을 포함한 메일 전송
    @PostMapping("/send-certificate-email")
    public ResponseEntity<String> sendCertificateEmail(Authentication authentication, @RequestParam("file") MultipartFile file) {
        if (authentication == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        
        String currentUserId = organizationService.getEmployeeIdByUsername(authentication.getName());
        
        try {
            Optional<EmployeeDTO> employeeOptional = organizationService.getEmployeeById(currentUserId);
            if (employeeOptional.isPresent()) {
                EmployeeDTO employee = employeeOptional.get();
                String recipientEmail = employee.getEmpEmail(); 
                
                if (recipientEmail == null || recipientEmail.isEmpty()) {
                    return ResponseEntity.badRequest().body("직원 정보에 이메일 주소가 없습니다.");
                }

                String emailSubject = "재직 증명서 발급 안내";
                String emailText = "안녕하세요, " + employee.getEmpName() + "님.\n\n" + "요청하신 재직 증명서가 첨부되었습니다.";
                
                emailService.sendEmailWithAttachment(recipientEmail, emailSubject, emailText, file);
                return ResponseEntity.ok("메일이 성공적으로 " + recipientEmail + "로 전송되었습니다.");
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("로그인된 사용자의 정보를 찾을 수 없습니다.");
            }
        } catch (MessagingException | IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("메일 전송에 실패했습니다: " + e.getMessage());
        }
    }

    // 12. 사원 검색 API
    @GetMapping("/employees/search")
    public ResponseEntity<List<EmployeeDTO>> searchEmployees(
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "term", required = false) String term,
            @RequestParam(value = "name", required = false) String name
    ) {
        String searchTerm = (term == null && name != null) ? name : term;
        String searchCategory = (category == null) ? "all" : category;

        if (searchTerm == null || searchTerm.trim().isEmpty()) {
            return ResponseEntity.ok(Collections.emptyList());
        }

        List<EmployeeDTO> employees = organizationService.searchEmployees(searchCategory, searchTerm);
        return ResponseEntity.ok(employees);
    }
    
    // 13. 사원 급여 정보(기본급) 조회 API 
    @GetMapping("/employees/{empId}/salary-info")
    public ResponseEntity<SalaryInfoDTO> getEmployeeSalaryInfo(@PathVariable("empId") String empId) {
        try {
            SalaryInfoDTO salaryInfo = organizationService.getSalaryInfo(empId);
            return ResponseEntity.ok(salaryInfo);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // 14. 특정 사원의 연봉을 업데이트하는 API 
    @PutMapping("/employees/{empId}/salary")
    public ResponseEntity<Void> updateEmployeeSalary(
            @PathVariable("empId") String empId,
            @RequestBody Map<String, Integer> payload) {
        
        Integer annualSalary = payload.get("annualSalary");
        if (annualSalary == null) {
            return ResponseEntity.badRequest().build();
        }
        organizationService.updateEmployeeSalary(empId, annualSalary);
        return ResponseEntity.ok().build();
    }
    
    // 15. 사원의 부서 이동 API
    @PutMapping("/employees/{empId}/department")
    public ResponseEntity<Void> updateEmployeeDepartment(
            @PathVariable("empId") String empId,
            @RequestBody Map<String, String> payload) {
        
        String newDeptCode = payload.get("newDeptCode");
        if (newDeptCode == null || newDeptCode.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        
        try {
            organizationService.updateEmployeeDepartment(empId, newDeptCode);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    // 16. 보안 처리된 전체 직원 목록 조회
    @GetMapping("/employees/safe")
    public ResponseEntity<List<EmployeeDetailDTO>> getSafeAllEmployees() {
        List<EmployeeDetailDTO> employees = organizationService.getSafeAllEmployees();
        return ResponseEntity.ok(employees);
    }

    // 17. 인사팀이 조직도에서 특정 직원의 정보를 수정하는 API (권한 확인 로직 포함)
    @PutMapping("/employees/{empId}")
    public ResponseEntity<Void> updateEmployeeFromOrg(
            @PathVariable String empId,
            @RequestBody EmployeeHrUpdateDTO dto,
            Authentication authentication) {
        
        String currentUserId = authentication.getName();
        organizationService.updateEmployeeInfoByHr(empId, dto, currentUserId);
        return ResponseEntity.ok().build();
    }

    // 18. 현재 로그인한 사용자의 상세 정보를 조회하는 API ('내 정보' 페이지용)
    @GetMapping("/my-info")
    public ResponseEntity<EmployeeInfoDTO> getMyInfo(Authentication authentication) {
        String currentUserId = authentication.getName();
        return ResponseEntity.ok(organizationService.findMyInfo(currentUserId));
    }

    // 19. 현재 로그인한 사용자의 개인 정보를 수정하는 API
    @PutMapping("/my-info")
    public ResponseEntity<Void> updateMyInfo(@RequestBody EmployeeUpdateDTO dto, Authentication authentication) {
        String currentUserId = authentication.getName();
        organizationService.updateMyInfo(currentUserId, dto);
        return ResponseEntity.ok().build();
    }
}

