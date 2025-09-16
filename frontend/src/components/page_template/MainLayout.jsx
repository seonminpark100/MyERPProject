import React from 'react';
import { Outlet } from 'react-router-dom';
import TopNavi from './TopNavi.jsx';
import SideBar from './SideBar.jsx'; 
import '../../App.css';

const MainLayout = ({ isLoggedIn, handleLogout }) => {
  return (

    <div className="app-container"> 
      <TopNavi isLoggedIn={isLoggedIn} handleLogout={handleLogout} />
      <div className="main-layout">
        <SideBar />
        <main className="main-content">
          <Outlet /> 
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
