package com.erp.springboot.auth;

import com.erp.springboot.hr.entity.Employee;
import com.erp.springboot.hr.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final EmployeeRepository employeeRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Employee employee = employeeRepository.findById(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

        List<GrantedAuthority> authorities = new ArrayList<>();

        // 1. 역할(emp_role)을 권한으로 추가
        if (employee.getEmpRole() != null && !employee.getEmpRole().isEmpty()) {
            authorities.add(new SimpleGrantedAuthority(employee.getEmpRole()));
        }

        // 2. 직책(emp_position)도 권한으로 추가
        if (employee.getEmpPosition() != null && !employee.getEmpPosition().isEmpty()) {
            authorities.add(new SimpleGrantedAuthority(employee.getEmpPosition()));
        }
        
        // 3. '팀장' 직책을 가진 사용자는 'ROLE_TEAM_LEADER' 권한을 부여
        if ("팀장".equals(employee.getEmpPosition())) {
            authorities.add(new SimpleGrantedAuthority("ROLE_TEAM_LEADER"));
        }

        return new User(employee.getEmpId(), employee.getEmpPw(), authorities);
    }
}