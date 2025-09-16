import React, { useState, useEffect } from 'react';
import { Button, ButtonGroup, Card, Row, Col } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import OrgChart from './OrgChart.jsx';
import EmployeeDetail from './EmployeeDetail.jsx';
import CertificatePage from './CertificatePage.jsx';
import NewEmployeeForm from './NewEmployeeForm.jsx';
import LeaveRequestPage from './LeaveRequestPage.jsx';
import LeaveManagement from './LeaveManagement.jsx';
import OvertimePage from './OvertimePage.jsx';

const HumanResourcePage = () => {
    const [activeView, setActiveView] = useState('orgChart');
    const [hoveredButton, setHoveredButton] = useState(null);
    const [userRoles, setUserRoles] = useState([]);
    const [currentUserPosition, setCurrentUserPosition] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [orgChartKey, setOrgChartKey] = useState(Date.now());
    const location = useLocation();

    useEffect(() => {
        if (location.state?.initialView) {
            setActiveView(location.state.initialView);
        }
    }, [location.state]);

    const handleEmployeeSelect = (employee) => setSelectedEmployee(employee);
    
    const handleUpdate = () => {
        setOrgChartKey(Date.now());
    };

    useEffect(() => {
        const fetchCurrentUser = async () => {
            try {
                const response = await axios.get('http://localhost:8586/api/organization/employees/me', { withCredentials: true });
                if (response.data.empRole) {
                    setUserRoles(response.data.empRole.split(','));
                }
                if (response.data.empPosition) {
                    setCurrentUserPosition(response.data.empPosition);
                }
            } catch (error) {
                console.error("사용자 정보를 가져오는 데 실패했습니다:", error);
            }
        };
        fetchCurrentUser();
    }, []);
    
    const viewComponents = {
        orgChart: (
            <>
                <OrgChart 
                    key={orgChartKey} 
                    onSelect={handleEmployeeSelect} 
                    selectedEmployee={selectedEmployee}
                />
            </>
        ),
        certificate: <CertificatePage />,
        newUser: <NewEmployeeForm onComplete={handleUpdate} />, 
        leaveRequest: <LeaveRequestPage />,
        overtimeRequest: <OvertimePage />,
        leaveApproval: <LeaveManagement />,
    };
    
    const navButtons = [
        { viewName: 'orgChart', label: '조직도/사원관리' },
        { viewName: 'newUser', label: '신규 등록', condition: () => userRoles.includes('ROLE_HR') },
        { viewName: 'certificate', label: '증명서 발급' },
        { viewName: 'leaveRequest', label: '연차 신청' },
        { viewName: 'overtimeRequest', label: '초과근무 신청' },
        { viewName: 'leaveApproval', label: '휴가/초과근무 결재', condition: () => currentUserPosition === '팀장' },
    ];

    const getButtonStyle = (viewName) => {
        const isActive = activeView === viewName;
        const isHovered = hoveredButton === viewName;
    
        const baseStyle = {
            borderColor: isActive ? '#0d6efd' : '#dee2e6', 
            fontWeight: 'bold',
            transition: 'all 0.2s ease-in-out',
            borderWidth: '1px',
            borderStyle: 'solid',
        };
    
        if (isActive) {
            return {
                ...baseStyle,
                backgroundColor: isHovered ? '#0a58ca' : '#0d6efd', 
                color: 'white',
            };
        } else {
            return {
                ...baseStyle,
                backgroundColor: isHovered ? '#e7f0ff' : '#FFFFFF', 
                color: '#0d6efd',
            };
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <Card style={{ padding: '2rem', boxShadow: '0 4px 8px 0 rgba(0,0,0,0.1)', borderRadius: '10px' }}>
                <div className="mb-4">
                    <ButtonGroup>
                        {navButtons.map(button => {
                            if (!button.condition || button.condition()) {
                                return (
                                    <Button 
                                        key={button.viewName}
                                        style={getButtonStyle(button.viewName)} 
                                        onClick={() => setActiveView(button.viewName)}
                                        onMouseEnter={() => setHoveredButton(button.viewName)}
                                        onMouseLeave={() => setHoveredButton(null)}
                                    >
                                        {button.label}
                                    </Button>
                                );
                            }
                            return null;
                        })}
                    </ButtonGroup>
                </div>
                <div>
                    {viewComponents[activeView] || viewComponents.orgChart}
                </div>
            </Card>
        </div>
    );
};

export default HumanResourcePage;