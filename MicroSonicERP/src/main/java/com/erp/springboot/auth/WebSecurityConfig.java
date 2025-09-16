package com.erp.springboot.auth;

import java.util.Arrays;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import jakarta.servlet.DispatcherType;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class WebSecurityConfig {
	
	@Autowired
    public MyAuthFailureHandler myAuthFailureHandler;
	
	@Autowired
	private MyAuthSuccessHandler myAuthSuccessHandler;


	@Bean
	public SecurityFilterChain filterChain(HttpSecurity http) throws Exception{
	    http
	        .csrf((csrf) -> csrf.disable())
	        .cors((cors) -> cors.configurationSource(corsConfigurationSource()))
	        .authorizeHttpRequests((request) -> request
	            .dispatcherTypeMatchers(DispatcherType.FORWARD).permitAll()
	            .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
	            .requestMatchers("/", "/css/**", "/js/**", "/images/**").permitAll()
	            .requestMatchers("/myLogin.do", "/myLoginAction.do").permitAll()
	            .requestMatchers("/check-login-status").permitAll() 
                .requestMatchers("/api/organization/departments").permitAll()
                .requestMatchers("/api/salaries/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/accounts").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/employees").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/organization/employees/safe").authenticated()
                .requestMatchers("/api/organization/employees/me").authenticated()
                .requestMatchers("/api/organization/my-info").authenticated() // '내 정보' 조회/수정 API
                .requestMatchers(HttpMethod.PUT, "/api/organization/employees/**").authenticated() // 인사팀의 직원 수정 API
                .requestMatchers(HttpMethod.GET, "/api/accounting/transactions/my-submissions").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/accounting/transactions/my-references").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/accounting/transactions/pending-search").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/accounting/transactions/**").authenticated()
                .requestMatchers("/api/hr/attendance/pending-requests").hasAnyAuthority("ROLE_MANAGER", "ROLE_HR", "ROLE_TEAM_LEADER")
                .requestMatchers("/api/approvals/**").authenticated()
	            .requestMatchers("/api/**").authenticated()
	            .anyRequest().authenticated()
	        );
	        
	    http.formLogin((formLogin) -> formLogin
	            .loginPage("/myLogin.do") 
	            .loginProcessingUrl("/myLoginAction.do")
	            .successHandler(myAuthSuccessHandler)
	            .failureHandler(myAuthFailureHandler)
	            .usernameParameter("emp_id")
	            .passwordParameter("emp_pw")
	            .permitAll()
	    );
	    
	    http.logout((logout) -> logout
	            .logoutUrl("/myLogout.do")
	            .logoutSuccessUrl("/")
	            .invalidateHttpSession(true)
	            .deleteCookies("JSESSIONID")
	            .permitAll());
	    
	    http.exceptionHandling((expHandling) -> expHandling
	            .accessDeniedPage("/denied.do"));
	            
	    return http.build();
	}
	
	@Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:5173"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration); 
        return source;
    }

	
	@Bean
    public BCryptPasswordEncoder bCryptPasswordEncoder() {
        return new BCryptPasswordEncoder();
	}
}

