import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import Home from './components/page_template/home.jsx'; 
import Login from './Login.jsx'; 
import Dashboard from './components/hr/Dashboard.jsx'; 
import HumanResourcePage from './components/hr/HumanResourcePage.jsx'; 
import CertificatePage from './components/hr/CertificatePage.jsx';
import SalaryPage from './components/Salaries/SalaryPage.jsx';
import BenefitPage from './components/Salaries/BenefitPage.jsx';
import TransactionCreatePage from './components/Transaction/TransactionCreatePage.jsx';
import MySubmissionsPage from './components/Transaction/MySubmissionsPage.jsx'; 
import ApprovalPage from './components/Transaction/ApprovalPage.jsx';
import { ToastContainer } from 'react-toastify'; 
import 'react-toastify/dist/ReactToastify.css'; 
import MyReferencesPage from './components/Transaction/MyReferencesPage.jsx';
import AccountingReportPage from './components/Transaction/AccountingReportPage.jsx';
import GroupwareHomePage from './components/groupware/GroupwareHomePage.jsx';

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';


// --- 인증 상태를 체크하는 컴포넌트 ---
const AuthChecker = ({ isLoggedIn, children }) => {
    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }
    return children;
};


// --- 앱의 메인 컨텐츠 및 라우팅 로직 ---
const AppContent = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isLoading, setIsLoading] = useState(true); 
    const navigate = useNavigate();

    useEffect(() => {
        const checkLoginStatus = async () => {
            try {
                const response = await axios.get('/check-login-status', { withCredentials: true });
                if (response.data.isLoggedIn) {
                    setIsLoggedIn(true); 
                }
            } catch (error) {
                console.error("Failed to check initial login status:", error);
                setIsLoggedIn(false); 
            } finally {
                setIsLoading(false);
            }
        };
        checkLoginStatus();
    }, []); 

    const handleLoginSuccess = () => {
        setIsLoggedIn(true); 
        navigate('/'); 
    };

    const handleLogout = async () => {
        try {
            await axios.post('/logout', {}, { withCredentials: true });
        } catch (error) {
            console.error("Server logout failed:", error);
        } finally {
            setIsLoggedIn(false);
            navigate('/login');
        }
    };

    if (isLoading) {
        return <div>Loading application...</div>;
    }

    return (
        <div className="app-container">
            <Routes>
                <Route path="/login" element={isLoggedIn ? <Navigate to="/" replace /> : <Login onLoginSuccess={handleLoginSuccess} />} />
                <Route path="/" element={<AuthChecker isLoggedIn={isLoggedIn}><Home isLoggedIn={isLoggedIn} handleLogout={handleLogout} /></AuthChecker>}>
                    <Route index element={<Dashboard />} />
                    <Route path="groupware" element={<GroupwareHomePage />} />
                    
                    <Route path="hr/management" element={<HumanResourcePage />} />
                    <Route path="certificate" element={<CertificatePage />} />
                    <Route path="hr/salary" element={<SalaryPage />} />
                    <Route path="benefits" element={<BenefitPage />} />
                    <Route path="accounting/transactions/create" element={<TransactionCreatePage />} />
                    <Route path="accounting/transactions/my-submissions" element={<MySubmissionsPage />} />
                    <Route path="approvals" element={<ApprovalPage />} />
                    <Route path="accounting/transactions/my-references" element={<MyReferencesPage />} /> 
                    <Route path="accounting/reports/monthly-finance" element={<AccountingReportPage />} /> 
                </Route>
            </Routes>
            <ToastContainer />
        </div> 
    );
};


// --- 최상위 App 컴포넌트 ---
function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );
}

export default App;

