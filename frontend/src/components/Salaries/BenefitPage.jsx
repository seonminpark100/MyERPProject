import React, { useState, useEffect } from 'react';
import { Button, ButtonGroup, Card } from 'react-bootstrap';
import axios from 'axios';
import BenefitRequestPage from './BenefitRequestPage.jsx';
import BenefitManagementPage from './BenefitManagementPage.jsx';

const BenefitPage = () => {
    const [activeView, setActiveView] = useState('request');
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        const fetchCurrentUser = async () => {
            try {
                const response = await axios.get('http://localhost:8586/api/organization/employees/me', { withCredentials: true });
                setCurrentUser(response.data); 
            } catch (error) {
                console.error("사용자 정보를 가져오는 데 실패했습니다:", error);
            }
        };
        fetchCurrentUser();
    }, []);

    const viewComponents = {
        request: <BenefitRequestPage />,
        management: <BenefitManagementPage />,
    };

    const handleViewChange = (viewName) => {
        console.log(`[디버그] 버튼 클릭! activeView를 '${viewName}'으로 변경합니다.`);
        setActiveView(viewName);
    };

    const navButtons = [
        { viewName: 'request', label: '복리후생' },
        { 
            viewName: 'management', 
            label: '복리후생 결재', 
            condition: () => {
                if (!currentUser) return false;
                const roles = currentUser.empRole ? currentUser.empRole.split(',') : [];
                const position = currentUser.empPosition || '';
                return roles.includes('ROLE_MANAGER') || position === '팀장';
            }
        },
    ];

    console.log(`[디버그] 컴포넌트 렌더링 중... 현재 activeView: '${activeView}'`);

    return (
        <div style={{ padding: '20px' }}>
            <h4 className="fw-bold">복리후생</h4>
            <hr />
            <Card style={{ padding: '2rem', boxShadow: '0 4px 8px 0 rgba(0,0,0,0.1)', borderRadius: '10px' }}>
                <div className="mb-4">
                    <ButtonGroup>
                        {navButtons.map(button => {
                            if (!button.condition || button.condition()) {
                                return (
                                    <Button 
                                        key={button.viewName} 
                                        variant={activeView === button.viewName ? 'primary' : 'outline-primary'} 
                                        onClick={() => handleViewChange(button.viewName)}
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
                    {viewComponents[activeView]}
                </div>
            </Card>
        </div>
    );
};

export default BenefitPage;