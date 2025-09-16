import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Spinner } from 'react-bootstrap';
import axios from 'axios';

const CardIcon = ({ path }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ width: '32px', height: '32px', opacity: 0.7 }}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
    </svg>
);

const Dashboard = () => {
    const [summary, setSummary] = useState({
        pendingApprovals: 0,
        mySubmissions: 0,
        myReferences: 0,
    });
    const [leaveBalance, setLeaveBalance] = useState({
        totalAnnualLeave: 0,
        usedAnnualLeave: 0,
        remainingAnnualLeave: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentDate, setCurrentDate] = useState('');
    const [userName, setUserName] = useState('사용자');

    useEffect(() => {
        const getFormattedDate = () => {
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            const week = ['일', '월', '화', '수', '목', '금', '토'];
            const dayOfWeek = week[today.getDay()];
            return `${year}년 ${month}월 ${day}일 (${dayOfWeek})`;
        };
        setCurrentDate(getFormattedDate());

        const fetchDashboardData = async () => {
            try {
                const [summaryResponse, meResponse, leaveResponse] = await Promise.all([
                    axios.get('http://localhost:8586/api/dashboard/summary', { withCredentials: true }),
                    axios.get('http://localhost:8586/api/organization/employees/me', { withCredentials: true }),
                    axios.get('http://localhost:8586/api/hr/attendance/annual-leave-info', { withCredentials: true })
                ]);

                setSummary(summaryResponse.data);
                setUserName(meResponse.data.empName || '사용자');
                
                if (leaveResponse.data) {
                    const total = leaveResponse.data.totalAnnualLeave;
                    const used = leaveResponse.data.usedAnnualLeave;
                    
                    const totalDays = typeof total === 'string' ? parseFloat(total) : total;
                    const usedDays = typeof used === 'string' ? parseFloat(used) : used;

                    const remainingDays = (totalDays || 0) - (usedDays || 0);

                    setLeaveBalance({
                        totalAnnualLeave: totalDays,
                        usedAnnualLeave: usedDays,
                        remainingAnnualLeave: remainingDays
                    });
                }
            } catch (err) {
                console.error("대시보드 데이터 로딩 실패:", err);
                setError('데이터를 불러오는 데 실패했습니다. 잠시 후 다시 시도해주세요.');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // cardData 변수를 return 문 바로 위로 옮깁니다.
    const cardData = [
        {
            title: '결재할 문서',
            count: summary.pendingApprovals,
            path: '/approvals',
            bsClass: 'bg-primary',
            icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
        },
        {
            title: '상신한 문서',
            count: summary.mySubmissions,
            path: '/accounting/transactions/my-submissions',
            bsClass: 'bg-success',
            icon: 'M7 11l5-5m0 0l5 5m-5-5v12'
        },
        {
            title: '참조 문서',
            count: summary.myReferences,
            path: '/accounting/transactions/my-references',
            bsClass: 'bg-warning text-dark',
            icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
        },
    ];

    if (loading) {
        return <div className="p-5 text-center"><Spinner animation="border" /></div>;
    }

    if (error) {
        return <div className="p-5 text-center text-danger">{error}</div>;
    }

    return (
        <Container fluid className="p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold mb-0">대시보드</h2>
                    <p className="fw-bold text-muted mb-0">안녕하세요, {userName}님! 오늘 처리할 업무를 확인해보세요.</p>
                </div>
                <div className="text-end">
                    <p className="fw-bold text-secondary mb-0">{currentDate}</p>
                </div>
            </div>

            <Row className="mb-4">
                <Col>
                    <Card className="shadow h-100 p-3">
                        <Card.Title as="h5">내 휴가 정보</Card.Title>
                        <Card.Body className="p-0 mt-2">
                            <Row>
                                <Col>
                                    <div className="text-center">
                                        <h4 className="mb-0 fw-bold">{leaveBalance.totalAnnualLeave}일</h4>
                                        <p className="text-muted mb-0">총 연차</p>
                                    </div>
                                </Col>
                                <Col>
                                    <div className="text-center">
                                        <h4 className="mb-0 fw-bold">{leaveBalance.usedAnnualLeave}일</h4>
                                        <p className="text-muted mb-0">사용한 연차</p>
                                    </div>
                                </Col>
                                <Col>
                                    <div className="text-center">
                                        <h4 className="mb-0 fw-bold">{leaveBalance.remainingAnnualLeave}일</h4>
                                        <p className="text-muted mb-0">남은 연차</p>
                                    </div>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row>
                {cardData.map((card, index) => (
                    <Col key={index} md={4} className="mb-4">
                        <Link to={card.path} className="text-decoration-none">
                            <Card className={`text-white shadow h-100 ${card.bsClass}`}>
                                <Card.Body className="d-flex flex-column justify-content-between">
                                    <div className="d-flex justify-content-between align-items-start">
                                        <Card.Title as="h4">{card.title}</Card.Title>
                                        <CardIcon path={card.icon} />
                                    </div>
                                    <div>
                                        <h1 className="display-4 fw-bold text-end">{card.count}</h1>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Link>
                    </Col>
                ))}
            </Row>
        </Container>
    );
};

export default Dashboard;