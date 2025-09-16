import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button, Container, Card, Spinner, Row, Col } from 'react-bootstrap';
import { toast } from 'react-toastify';
import SalaryForm from './SalaryForm';
import PayslipDetail from './PayslipDetail';
import SalaryStandardsPage from './SalaryStandardsPage'; 
import PayslipListPage from './PayslipListPage'; 

const SalaryPage = () => {
    const [activeTab, setActiveTab] = useState('create');
    const [payslip, setPayslip] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [createdSalaryCode, setCreatedSalaryCode] = useState('');
    const [error, setError] = useState('');
    const [payslipToReuse, setPayslipToReuse] = useState(null);
    
    // ▼▼▼ 복원: 사용자 역할을 저장하기 위한 state ▼▼▼
    const [userRoles, setUserRoles] = useState([]);

    // ▼▼▼ 복원: 현재 로그인한 사용자의 역할을 가져오는 로직 ▼▼▼
    useEffect(() => {
        const fetchCurrentUserRoles = async () => {
            try {
                const response = await axios.get('http://localhost:8586/api/organization/employees/me', { withCredentials: true });
                if (response.data.empRole) {
                    setUserRoles(response.data.empRole.split(','));
                }
            } catch (error) {
                console.error("사용자 정보를 가져오는 데 실패했습니다:", error);
            }
        };
        fetchCurrentUserRoles();
    }, []);

    const handleCreatePayslip = async (requestData) => {
        setIsLoading(true);
        setError('');
        setPayslip(null);
        
        try {
            const response = await axios.post('http://localhost:8586/api/salaries', requestData, { withCredentials: true });
            const salaryCode = response.data;
            toast.success(`급여 명세서가 성공적으로 생성되었습니다. 급여코드는: ${salaryCode}`);
            setCreatedSalaryCode(salaryCode);
            setPayslipToReuse(null);
        } catch (err) {
            console.error('급여 명세서 생성 실패:', err);
            const errorMsg = err.response?.data?.message || err.response?.data?.error || '급여 생성 중 오류가 발생했습니다.';
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGetPayslip = async (salaryCode) => {
        if (!salaryCode) return;
        
        setIsLoading(true);
        setError('');
        try {
            const response = await axios.get(`http://localhost:8586/api/salaries/${salaryCode}`, { withCredentials: true });
            setPayslip(response.data);
        } catch (err) {
            console.error('급여 조회 실패:', err);
            const errorMsg = err.response?.data?.message || err.response?.data?.error || '급여 조회 중 오류가 발생했습니다.';
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendEmail = async (salaryCode) => {
        if (!salaryCode) return alert('오류: 급여 코드가 없습니다.');
        if (!window.confirm(`'${salaryCode}' 명세서를 이메일로 발송하시겠습니까?`)) return;

        try {
            const response = await axios.post(`http://localhost:8586/api/salaries/${salaryCode}/send-email`, {}, { withCredentials: true });
            toast.success(response.data || '급여 명세서가 성공적으로 발송되었습니다.');
        } catch (err) {
            console.error('이메일 발송 실패:', err);
            const errorMsg = err.response?.data?.message || err.response?.data?.error || '이메일 발송에 실패했습니다.';
            toast.error(errorMsg);
        }
    };

    useEffect(() => {
        if (createdSalaryCode) {
            handleGetPayslip(createdSalaryCode);
        }
    }, [createdSalaryCode]);
    
    const handleReusePayslip = (payslipData) => {
        setPayslipToReuse(payslipData);
        setActiveTab('create');
        setPayslip(null);
        toast.info("선택한 명세서 내역을 불러왔습니다. 지급년월을 변경해주세요.");
    };
    
    // ▼▼▼ 수정: navTabs 배열에 '급여 기준 관리' 탭 조건부 렌더링 추가 ▼▼▼
    const navTabs = [
        { viewName: 'create', label: '급여 생성' },
        { viewName: 'list', label: '명세서 목록' },
        // 'ROLE_HR' 역할을 가진 사용자에게만 이 탭이 보이도록 설정
        userRoles.includes('ROLE_HR') && { viewName: 'standards', label: '급여 기준 관리' }
    ].filter(Boolean); // false 값을 배열에서 제거하여 정리합니다.

    const getTabStyle = (viewName, isLast) => {
        const isActive = activeTab === viewName;
        const style = {
            padding: '10px 20px', border: 'none', borderRight: isLast ? 'none' : '1px solid #dee2e6',
            backgroundColor: '#FFFFFF', color: '#495057', fontWeight: 'bold',
            transition: 'all 0.2s ease-in-out', borderRadius: 0,
        };
        if (isActive) {
            style.backgroundColor = '#e7f0ff';
            style.color = '#0d6efd';
        }
        return style;
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'create':
                return (
                    <Row>
                        <Col md={7}>
                            <Card>
                                <Card.Header as="h5">지급/공제 입력</Card.Header>
                                <Card.Body>
                                    <SalaryForm 
                                        onCreate={handleCreatePayslip} 
                                        isLoading={isLoading} 
                                        payslipToReuse={payslipToReuse} 
                                        setPayslipToReuse={setPayslipToReuse}
                                    />
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={5}>
                            {payslip ? (
                                <PayslipDetail payslip={payslip} onSendEmail={() => handleSendEmail(payslip.salaryCode)} />
                            ) : (
                                <Card>
                                    <Card.Header as="h5">급여 명세서</Card.Header>
                                    <Card.Body>
                                        <div className="text-center" style={{padding: '3rem 0'}}>
                                            {isLoading ? (
                                                <><Spinner animation="border" /><p className="mt-2">처리 중...</p></>
                                            ) : (
                                                <p className="text-muted">급여 명세서를 생성하여 조회하세요.</p>
                                            )}
                                            {error && <p className="text-danger mt-3">{error}</p>}
                                        </div>
                                    </Card.Body>
                                </Card>
                            )}
                        </Col>
                    </Row>
                );
            case 'list':
                return <PayslipListPage onReusePayslip={handleReusePayslip} />;
            // ▼▼▼ 추가: 'standards' 탭을 클릭했을 때 보여줄 컴포넌트 렌더링 로직 ▼▼▼
            case 'standards':
                return <SalaryStandardsPage />;
            default:
                return null;
        }
    };

    return (
        <Container fluid className="mt-4">
            <h4 className="fw-bold">급여 관리</h4>
            <hr />
            <Card style={{ padding: '2rem', boxShadow: '0 4px 8px 0 rgba(0,0,0,0.1)', borderRadius: '10px' }}>
                <div className="mb-4">
                    <div style={{ display: 'flex', border: '1px solid #dee2e6', borderRadius: '0.375rem', overflow: 'hidden' }}>
                        {navTabs.map((tab, index) => {
                            if (!tab) return null; // filter(Boolean)으로 인해 null이 된 요소를 렌더링하지 않도록 방지
                            const isLast = index === navTabs.length - 1;
                            return (
                                <Button key={tab.viewName} style={getTabStyle(tab.viewName, isLast)} onClick={() => setActiveTab(tab.viewName)}>
                                    {tab.label}
                                </Button>
                            );
                        })}
                    </div>
                </div>
                <div>
                    {renderTabContent()}
                </div>
            </Card>
        </Container>
    );
};

export default SalaryPage;