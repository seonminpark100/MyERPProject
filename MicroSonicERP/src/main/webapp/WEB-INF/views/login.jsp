<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>로그인 - Micro Sonic ERP</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="/css/login.css" rel="stylesheet">
</head>
<body>
    <div class="login-container">
        <div class="card p-4 login-card">
            <div class="text-center">
                <img src="/images/KakaoTalk_20250807_160122705.png" alt="Micro Sonic ERP Logo" class="mb-4 login-logo" />
            </div>
            <form action="/myLoginAction.do" method="post">
                <div class="form-group mb-3">
                    <label for="emp_id">사원 ID</label>
                    <input type="text" class="form-control login-form-input" id="emp_id" name="emp_id" required>
                </div>
                <div class="form-group mb-4">
                    <label for="emp_pw">비밀번호</label>
                    <input type="password" class="form-control login-form-input" id="emp_pw" name="emp_pw"  required>
                </div>
                <button type="submit" class="btn btn-custom-primary">로그인</button>
            </form>
        </div>
    </div>
</body>
</html>