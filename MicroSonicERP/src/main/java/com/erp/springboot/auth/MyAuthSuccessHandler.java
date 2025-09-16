package com.erp.springboot.auth;

import java.io.IOException;

import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
// 필요한 import 추가
import org.springframework.security.web.savedrequest.HttpSessionRequestCache;
import org.springframework.security.web.savedrequest.SavedRequest;
import org.springframework.stereotype.Component;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class MyAuthSuccessHandler implements AuthenticationSuccessHandler
{

	// Spring Security가 로그인 전에 저장했던 요청을 가져오기 위한 객체
    private HttpSessionRequestCache requestCache = new HttpSessionRequestCache();

	@Override
	 public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, 
			 Authentication authentication) throws IOException, ServletException {
        
        // 1. 로그인 전에 사용자가 접근하려고 했던 URL (SavedRequest)이 있는지 확인
        SavedRequest savedRequest = requestCache.getRequest(request, response);

        if (savedRequest != null) {
            // SavedRequest가 있다면, 해당 URL로 리다이렉트 (로그인 전 요청 페이지로 돌아감)
            String targetUrl = savedRequest.getRedirectUrl();
            requestCache.removeRequest(request, response); 
            response.sendRedirect(targetUrl);
            return; // 리다이렉트 후 메서드 종료
        }

      //  Collection<? extends GrantedAuthority> authorities = authentication.getAuthorities();
       // Iterator<? extends GrantedAuthority> iterator = authorities.iterator();
        

       // String role = iterator.next().getAuthority(); 

            response.sendRedirect("/");
            return;
    }
	
}