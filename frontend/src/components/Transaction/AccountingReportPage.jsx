import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';

const numberFormat = new Intl.NumberFormat('ko-KR');

const AccountingReportPage = () => {
    const today = new Date();
    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth() + 1);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchSummary = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get('/api/accounting/reports/monthly-finance', {
                params: { year, month },
                withCredentials: true,
            });
            setSummary(response.data);
        } catch (err) {
            console.error('월간 재무 요약 조회 실패:', err);
            setError('월간 재무 요약을 불러오지 못했습니다.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSummary();
    }, []);

    return (
        <div>
            <h4>월간 재무 요약</h4>
            <hr />

            <Card className="mb-3">
                <Card.Body>
                    <Row className="g-2 align-items-end">
                        <Col md={3}>
                            <Form.Label>연도</Form.Label>
                            <Form.Control type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} />
                        </Col>
                        <Col md={3}>
                            <Form.Label>월</Form.Label>
                            <Form.Control type="number" min="1" max="12" value={month} onChange={(e) => setMonth(Number(e.target.value))} />
                        </Col>
                        <Col md="auto">
                            <Button onClick={fetchSummary}>조회</Button>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {loading && <Spinner animation="border" role="status" className="d-block mx-auto" />}
            {error && <Alert variant="danger">{error}</Alert>}

            {!loading && !error && summary && (
                <Row className="g-3">
                    <Col md={3}><Card><Card.Body><div className="text-muted small">매출 합계</div><div className="fs-4 fw-bold text-success">{numberFormat.format(summary.totalRevenue)} 원</div></Card.Body></Card></Col>
                    <Col md={3}><Card><Card.Body><div className="text-muted small">매입 합계</div><div className="fs-4 fw-bold text-primary">{numberFormat.format(summary.totalPurchase)} 원</div></Card.Body></Card></Col>
                    <Col md={3}><Card><Card.Body><div className="text-muted small">비용 합계</div><div className="fs-4 fw-bold text-warning">{numberFormat.format(summary.totalExpense)} 원</div></Card.Body></Card></Col>
                    <Col md={3}><Card><Card.Body><div className="text-muted small">순손익</div><div className={`fs-4 fw-bold ${summary.netIncome >= 0 ? 'text-success' : 'text-danger'}`}>{numberFormat.format(summary.netIncome)} 원</div></Card.Body></Card></Col>
                </Row>
            )}
        </div>
    );
};

export default AccountingReportPage;
