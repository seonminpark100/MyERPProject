import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, Col, Row, Spinner, Table, Alert, Badge } from 'react-bootstrap';

const summaryCards = [
    { key: 'totalEmployees', label: '전체 직원', variant: 'primary' },
    { key: 'pendingAttendances', label: '대기 중 근태 결재', variant: 'warning' },
    { key: 'pendingTransactions', label: '대기 중 전표 결재', variant: 'danger' },
    { key: 'myPendingTransactions', label: '내 대기 전표', variant: 'info' },
    { key: 'mySubmittedTransactions', label: '내 상신 전표(누적)', variant: 'success' },
];

const GroupwareHomePage = () => {
    const [summary, setSummary] = useState(null);
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchGroupwareData = async () => {
            try {
                const [summaryRes, noticesRes] = await Promise.all([
                    axios.get('http://localhost:8586/api/groupware/summary', { withCredentials: true }),
                    axios.get('http://localhost:8586/api/groupware/notices', { withCredentials: true }),
                ]);
                setSummary(summaryRes.data);
                setNotices(noticesRes.data);
            } catch (err) {
                console.error('그룹웨어 데이터를 불러오지 못했습니다.', err);
                setError('그룹웨어 데이터를 불러오지 못했습니다. 서버 상태를 확인해주세요.');
            } finally {
                setLoading(false);
            }
        };

        fetchGroupwareData();
    }, []);

    if (loading) {
        return <Spinner animation="border" role="status" className="d-block mx-auto" />;
    }

    if (error) {
        return <Alert variant="danger">{error}</Alert>;
    }

    return (
        <div>
            <h4>그룹웨어 홈</h4>
            <hr />

            <Row className="g-3 mb-4">
                {summaryCards.map((card) => (
                    <Col key={card.key} xl={3} md={6}>
                        <Card className="h-100">
                            <Card.Body>
                                <div className="text-muted small">{card.label}</div>
                                <div className={`fs-3 fw-bold text-${card.variant}`}>
                                    {summary?.[card.key] ?? 0}
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                    <span>사내 공지</span>
                    <Badge bg="secondary">최근 {notices.length}건</Badge>
                </Card.Header>
                <Card.Body>
                    <Table hover responsive>
                        <thead>
                            <tr>
                                <th style={{ width: '15%' }}>분류</th>
                                <th>제목</th>
                                <th style={{ width: '20%' }}>등록일</th>
                            </tr>
                        </thead>
                        <tbody>
                            {notices.map((notice, index) => (
                                <tr key={`${notice.title}-${index}`}>
                                    <td>{notice.category}</td>
                                    <td>{notice.title}</td>
                                    <td>{notice.postedDate}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Card.Body>
            </Card>
        </div>
    );
};

export default GroupwareHomePage;
