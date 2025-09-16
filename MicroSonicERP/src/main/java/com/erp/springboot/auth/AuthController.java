package com.erp.springboot.auth;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuthController {

    @GetMapping("/check-login-status")
    public ResponseEntity<Map<String, Object>> checkLoginStatus() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        boolean isLoggedIn = authentication != null && 
                             authentication.isAuthenticated() && 
                             !(authentication.getPrincipal() instanceof String && 
                               authentication.getPrincipal().equals("anonymousUser"));

        Map<String, Object> response = Collections.singletonMap("isLoggedIn", isLoggedIn);
        
        return ResponseEntity.ok(response);
    }
}