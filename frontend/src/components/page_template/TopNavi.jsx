import React from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '/src/assets/micro_sonic_logo.png';
import '/src/App.css';

// 부모 컴포넌트로부터 isLoggedIn, handleLogout props를 전달받습니다.
function TopNavi({ isLoggedIn, handleLogout }) {
  const navigate = useNavigate();

  const handleSignInClick = () => {
    navigate('/login');
  };

  return (
    <nav className="navbar">
      {/* 로고 */}
      <a className="navbar-brand" href="/">
        <img src={logo} alt="Micro Sonic Logo" height='50px' />
      </a>
      
      <div>
        {isLoggedIn ? (
          // 로그인 상태일 때: 'Sign Out' 버튼 표시
          <button className="cancel-button" onClick={handleLogout}>
            Sign Out
          </button>
        ) : (
          // 로그아웃 상태일 때: 'Sign In' 버튼 표시
          <button className="basic-button" onClick={handleSignInClick}>
            Sign in
          </button>
        )}
      </div>
    </nav>
  );
}

export default TopNavi;