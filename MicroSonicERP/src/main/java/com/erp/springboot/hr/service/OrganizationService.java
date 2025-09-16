package com.erp.springboot.hr.service;

import com.erp.springboot.hr.dto.DepartmentDTO;
import com.erp.springboot.hr.dto.EmployeeCreateDTO;
import com.erp.springboot.hr.dto.EmployeeDTO;
import com.erp.springboot.hr.dto.EmployeeDetailDTO;
import com.erp.springboot.hr.dto.EmployeeHrUpdateDTO;
import com.erp.springboot.hr.dto.EmployeeInfoDTO;
import com.erp.springboot.hr.dto.EmployeeUpdateDTO;
import com.erp.springboot.hr.dto.SalaryInfoDTO;
import com.erp.springboot.hr.entity.Department;
import com.erp.springboot.hr.entity.Employee;
import com.erp.springboot.hr.repository.DepartmentRepository;
import com.erp.springboot.hr.repository.EmployeeRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class OrganizationService {

    private final BCryptPasswordEncoder bCryptPasswordEncoder;
    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    public OrganizationService(DepartmentRepository departmentRepository, EmployeeRepository employeeRepository, BCryptPasswordEncoder bCryptPasswordEncoder) {
        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
        this.bCryptPasswordEncoder = bCryptPasswordEncoder;
    }

    // 1. 모든 부서 목록(계층 구조) 조회
    @Transactional(readOnly = true)
    public List<DepartmentDTO> getDepartmentHierarchy() {
        return departmentRepository.findAllWithEmployees().stream()
                .map(DepartmentDTO::new)
                .collect(Collectors.toList());
    }

    // 2. 특정 부서 정보 조회
    @Transactional(readOnly = true)
    public Optional<DepartmentDTO> getDepartmentWithEmployees(String deptCode) {
        return departmentRepository.findById(deptCode)
                .map(DepartmentDTO::new);
    }

    // 3. 특정 부서에 속한 모든 사원 목록 조회
    @Transactional(readOnly = true)
    public List<EmployeeDTO> getEmployeesByDepartmentCode(String deptCode) {
        return employeeRepository.findByDepartmentDeptCode(deptCode).stream()
                .map(EmployeeDTO::new)
                .collect(Collectors.toList());
    }
    
    // 부서 코드로 부서에 속한 직원 목록을 조회하는 새로운 메소드 추가
    @Transactional(readOnly = true)
    public List<Employee> getEmployeesByDeptCode(String deptCode) {
        return employeeRepository.findByDepartmentDeptCode(deptCode);
    }

    // 4. 모든 사원 목록 조회
    @Transactional(readOnly = true)
    public List<EmployeeDTO> getAllEmployeesWithDepartments() {
        return employeeRepository.findAllWithDepartments().stream()
                .map(EmployeeDTO::new)
                .collect(Collectors.toList());
    }

    // 5. 새로운 부서 추가
    @Transactional
    public Department saveDepartment(Department department) {
        return departmentRepository.save(department);
    }
   
    // 6. 특정 사원 정보 조회
    @Transactional(readOnly = true)
    public Optional<EmployeeDTO> getEmployeeById(String empId) {
        return employeeRepository.findById(empId)
                .map(EmployeeDTO::new);
    }
    
    // 7. 프로필 업데이트 로직 (기본)
    @Transactional
    public EmployeeDTO updateEmployee(String empId, EmployeeDTO employeeDTO) {
        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found with id: " + empId));

        Optional.ofNullable(employeeDTO.getEmpName()).ifPresent(employee::setEmpName);
        Optional.ofNullable(employeeDTO.getEmpPosition()).ifPresent(employee::setEmpPosition);
        Optional.ofNullable(employeeDTO.getEmpEmail()).ifPresent(employee::setEmpEmail);
        Optional.ofNullable(employeeDTO.getEmpPhone()).ifPresent(employee::setEmpPhone);
        Optional.ofNullable(employeeDTO.getEmpAddr()).ifPresent(employee::setEmpAddr);

        if (employeeDTO.getDeptCode() != null && employee.getDepartment() != null && !employeeDTO.getDeptCode().equals(employee.getDepartment().getDeptCode())) {
            Department department = departmentRepository.findById(employeeDTO.getDeptCode())
                    .orElseThrow(() -> new EntityNotFoundException("Department not found with code: " + employeeDTO.getDeptCode()));
            employee.setDepartment(department);
        }

        Employee updatedEmployee = employeeRepository.save(employee);
        return new EmployeeDTO(updatedEmployee);
    }
    
    // 8. 사원 비밀번호 변경
    @Transactional
    public boolean updateEmployeePassword(String empId, String newPassword) {
        return employeeRepository.findById(empId)
                .map(employee -> {
                    employee.setEmpPw(bCryptPasswordEncoder.encode(newPassword));
                    employeeRepository.save(employee);
                    return true;
                })
                .orElse(false);
    }
    
    // 9. 신규 사원 추가
    @Transactional
    public Employee saveEmployee(EmployeeCreateDTO dto) {
        Department department = departmentRepository.findById(dto.getDeptCode())
                .orElseThrow(() -> new EntityNotFoundException("Department not found with code: " + dto.getDeptCode()));

        Employee employee = new Employee();
        employee.setEmpId(dto.getEmpId());
        employee.setEmpPw(bCryptPasswordEncoder.encode(dto.getEmpPw()));
        employee.setEmpName(dto.getEmpName());
        employee.setEmpPhone(dto.getEmpPhone());
        employee.setEmpEmail(dto.getEmpEmail());
        employee.setEmpRole(dto.getEmpRole());
        employee.setEmpPosition(dto.getEmpPosition());
        employee.setEmpJoindate(dto.getEmpJoindate());
        employee.setEmpAddr(dto.getEmpAddr());
        employee.setEnable(1);
        employee.setDepartment(department);

        return employeeRepository.save(employee);
    }
    
    // 10. 사원 삭제 로직
    @Transactional
    public void deleteEmployee(String empId) {
        if (!employeeRepository.existsById(empId)) {
            throw new EntityNotFoundException("Employee not found with id: " + empId);
        }
        employeeRepository.deleteById(empId);
    }
    
    // 11. 사용자 이름(username)으로 사원 ID 조회 메소드
    @Transactional(readOnly = true)
    public String getEmployeeIdByUsername(String username) {
        return employeeRepository.findById(username)
                .map(Employee::getEmpId)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found for username: " + username));
    }
    
    // 12. 동적 사원 검색 서비스 로직
    @Transactional(readOnly = true)
    public List<EmployeeDTO> searchEmployees(String category, String term) {
        List<Employee> employees;
        switch (category.toLowerCase()) {
            case "name":
                employees = employeeRepository.findByEmpNameContainingIgnoreCase(term);
                break;
            case "department":
                employees = employeeRepository.findByDepartment_DeptNameContainingIgnoreCase(term);
                break;
            case "position":
                employees = employeeRepository.findByEmpPositionContainingIgnoreCase(term);
                break;
            case "all":
                employees = employeeRepository.findByEmpNameContainingIgnoreCaseOrDepartment_DeptNameContainingIgnoreCaseOrEmpPositionContainingIgnoreCase(term, term, term);
                break;
            default:
                employees = Collections.emptyList();
                break;
        }
        return employees.stream().map(EmployeeDTO::new).collect(Collectors.toList());
    }

    // 13. 사원 급여 정보 조회
    @Transactional(readOnly = true)
    public SalaryInfoDTO getSalaryInfo(String empId) {
        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new EntityNotFoundException("해당 ID의 직원을 찾을 수 없습니다: " + empId));
        
        SalaryInfoDTO dto = new SalaryInfoDTO();
        dto.setAnnualSalary(employee.getAnnualSalary() != null ? employee.getAnnualSalary() : 0);
        return dto;
    }

    // 14. 연봉 업데이트
    @Transactional
    public void updateEmployeeSalary(String empId, Integer annualSalary) {
        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found with id: " + empId));
        
        employee.setAnnualSalary(annualSalary);
    }

    // 15. 사원 부서 이동 로직
    @Transactional
    public void updateEmployeeDepartment(String empId, String newDeptCode) {
        Employee employee = employeeRepository.findById(empId)
            .orElseThrow(() -> new EntityNotFoundException("직원을 찾을 수 없습니다: " + empId));
        
        Department newDepartment = departmentRepository.findById(newDeptCode)
            .orElseThrow(() -> new EntityNotFoundException("부서를 찾을 수 없습니다: " + newDeptCode));

        employee.setDepartment(newDepartment);
    }

    // 16. Controller의 /employees/safe API가 호출할 서비스 로직
    @Transactional(readOnly = true)
    public List<EmployeeDetailDTO> getSafeAllEmployees() {
        return employeeRepository.findAllWithDepartments().stream()
                .map(EmployeeDetailDTO::new)
                .collect(Collectors.toList());
    }

    // 17. 현재 로그인한 사용자의 정보를 조회 ('내 정보' 페이지용)
    @Transactional(readOnly = true)
    public EmployeeInfoDTO findMyInfo(String empId) {
        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new EntityNotFoundException("직원 정보를 찾을 수 없습니다."));
        return new EmployeeInfoDTO(employee);
    }

    // 18. 현재 로그인한 사용자의 개인 정보 수정 (연락처, 이메일, 비밀번호)
    @Transactional
    public void updateMyInfo(String empId, EmployeeUpdateDTO dto) {
        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new EntityNotFoundException("직원 정보를 찾을 수 없습니다."));
        
        Optional.ofNullable(dto.getEmpName()).ifPresent(employee::setEmpName);
        Optional.ofNullable(dto.getEmpAddr()).ifPresent(employee::setEmpAddr);
        Optional.ofNullable(dto.getContact()).ifPresent(employee::setEmpPhone);
        Optional.ofNullable(dto.getEmail()).ifPresent(employee::setEmpEmail);
        
        employee.setEmpPhone(dto.getContact());
        employee.setEmpEmail(dto.getEmail());

        if (dto.getNewPassword() != null && !dto.getNewPassword().isEmpty()) {
            if (dto.getCurrentPassword() == null || !bCryptPasswordEncoder.matches(dto.getCurrentPassword(), employee.getEmpPw())) {
                throw new IllegalArgumentException("현재 비밀번호가 일치하지 않습니다.");
            }
            employee.setEmpPw(bCryptPasswordEncoder.encode(dto.getNewPassword()));
        }

        employeeRepository.save(employee);
    }

    // 19. 인사팀이 조직도에서 특정 직원의 정보를 수정 (권한 확인 포함)
    @Transactional
    public void updateEmployeeInfoByHr(String targetEmpId, EmployeeHrUpdateDTO dto, String currentUserId) {
        Employee currentUser = employeeRepository.findById(currentUserId)
                .orElseThrow(() -> new EntityNotFoundException("현재 사용자 정보를 찾을 수 없습니다."));

        Employee targetUser = employeeRepository.findById(targetEmpId)
                .orElseThrow(() -> new EntityNotFoundException("대상 직원 정보를 찾을 수 없습니다."));

        // 권한 확인: 인사팀이거나, 자기 자신일 경우에만 수정 가능
        boolean isHrTeam = currentUser.getDepartment() != null && "인사팀".equals(currentUser.getDepartment().getDeptName());
        boolean isSelf = currentUserId.equals(targetEmpId);
        
        if (!isHrTeam && !isSelf) {
            throw new IllegalStateException("수정 권한이 없습니다.");
        }
        
        // 인사팀만 부서 및 직급 변경 가능
        if (isHrTeam) {
            if (dto.getDepartmentDeptCode() != null && targetUser.getDepartment() != null && !dto.getDepartmentDeptCode().equals(targetUser.getDepartment().getDeptCode())) {
                Department newDepartment = departmentRepository.findById(dto.getDepartmentDeptCode())
                        .orElseThrow(() -> new EntityNotFoundException("새로운 부서 정보를 찾을 수 없습니다."));
                targetUser.setDepartment(newDepartment);
            }
            if (dto.getEmpPosition() != null) {
                targetUser.setEmpPosition(dto.getEmpPosition());
            }
            if (dto.getEmpName() != null) {
                targetUser.setEmpName(dto.getEmpName());
            }
            if (dto.getEmpAddr() != null) {
                targetUser.setEmpAddr(dto.getEmpAddr());
            }
        }

        // 공통 정보 업데이트 (연락처, 이메일)
        if (dto.getContact() != null) {
            targetUser.setEmpPhone(dto.getContact());
        }
        if (dto.getEmail() != null) {
            targetUser.setEmpEmail(dto.getEmail());
        }
        
        employeeRepository.save(targetUser);
    }
    
    // 20. empId로 직급(empPosition)을 조회하는 메소드
    @Transactional(readOnly = true)
    public String getEmployeePosition(String empId) {
        return employeeRepository.findById(empId)
                .map(Employee::getEmpPosition)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found with id: " + empId));
    }

    // 21. empId로 부서코드(deptCode)를 조회하는 메소드
    @Transactional(readOnly = true)
    public String getEmployeeDepartmentCode(String empId) {
        return employeeRepository.findById(empId)
                .map(Employee::getDepartment)
                .map(Department::getDeptCode)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found or department is null with id: " + empId));
    }
}