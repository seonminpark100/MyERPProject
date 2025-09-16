import React from 'react';
import { Outlet } from 'react-router-dom';
import SideBar from './SideBar.jsx'; 
import TopNavi from './TopNavi.jsx'; 
import '../../App.css'; 

const Home = ({ isLoggedIn, handleLogout, page }) => {
    return (
        <div className="app-container">
            <TopNavi isLoggedIn={isLoggedIn} handleLogout={handleLogout} />
            
            <div className="main-layout">
                <SideBar />
                <main className="main-content">
                    {page ? page : <Outlet />} 
                </main>
            </div>
        </div>
    );
};

export default Home;
