package com.erp.springboot.auth;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.savedrequest.HttpSessionRequestCache;
import org.springframework.security.web.savedrequest.SavedRequest;
import org.springframework.stereotype.Component;
import com.fasterxml.jackson.databind.ObjectMapper; // JSON 처리를 위한 import
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class MyAuthSuccessHandler implements AuthenticationSuccessHandler {

	private HttpSessionRequestCache requestCache = new HttpSessionRequestCache();
	private ObjectMapper objectMapper = new ObjectMapper(); // ObjectMapper 인스턴스 생성

	@Override
	 public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, 
			 Authentication authentication) throws IOException, ServletException {
		
        // 1. 로그인 전에 사용자가 접근하려고 했던 URL (SavedRequest)이 있는지 확인
		SavedRequest savedRequest = requestCache.getRequest(request, response);

		if (savedRequest != null) {
            // 1-1. SavedRequest가 있다면 (일반적인 웹 접근), 해당 URL로 리다이렉트
			String targetUrl = savedRequest.getRedirectUrl();
			requestCache.removeRequest(request, response);	
			response.sendRedirect(targetUrl);
			return; // 리다이렉트 후 메서드 종료
		}

        // 2. SavedRequest가 없다면 (일반적인 로그인 페이지에서의 AJAX 로그인 시도)

        // 2-1. 응답 타입을 JSON으로 설정
        response.setContentType("application/json;charset=UTF-8");
        response.setStatus(HttpServletResponse.SC_OK); // HTTP 상태 코드 200 (OK) 설정

        // 2-2. 프론트엔드가 로그인 성공을 인식할 수 있도록 JSON 데이터 생성
        Map<String, Object> responseBody = new HashMap<>();
        responseBody.put("success", true);
        responseBody.put("message", "Login successful via AJAX.");
        // 필요하다면 사용자 정보나 역할을 추가할 수 있습니다.
        // responseBody.put("principal", authentication.getPrincipal());
        
        // 2-3. JSON 응답 전송
        response.getWriter().write(objectMapper.writeValueAsString(responseBody));
        
        // 응답을 보냈으므로 리턴하여 메서드를 종료합니다.
	}
	
}
