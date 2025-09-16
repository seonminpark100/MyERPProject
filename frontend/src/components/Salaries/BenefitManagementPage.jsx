import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const BenefitManagementPage = () => {
    const [pendingRequests, setPendingRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchPendingRequests = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get('http://localhost:8586/api/benefits/pending', { withCredentials: true });
            setPendingRequests(response.data);
        } catch (error) {
            console.error("결재 대기 목록을 불러오는 데 실패했습니다:", error);
            toast.error("결재 대기 목록을 불러오는 데 실패했습니다.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingRequests();
    }, []);

    const handleProcessRequest = async (benefitId, status) => {
        const action = status === 'APPROVED' ? '승인' : '반려';
        if (!window.confirm(`이 신청을 ${action} 처리하시겠습니까?`)) {
            return;
        }

        try {
            await axios.post(
                `http://localhost:8586/api/benefits/process/${benefitId}`, 
                null, 
                { 
                    params: { status },
                    withCredentials: true 
                }
            );
            
            toast.success(`신청이 성공적으로 ${action} 처리되었습니다.`);
            fetchPendingRequests();

        } catch (error) {
            const errorMsg = error.response?.data || "요청 처리에 실패했습니다.";
            toast.error(errorMsg);
            console.error("복리후생 결재 처리 실패:", error);
        }
    };

    if (isLoading) {
        return <div className="text-center p-5"><Spinner animation="border" /></div>;
    }

    return (
        <Container fluid>
            <Card>
                <Card.Header as="h4" className="fw-bold">복리후생 결재 관리</Card.Header>
                <Card.Body>
                    {pendingRequests.length > 0 ? (
                        <Table striped bordered hover responsive>
                            <thead>
                                <tr>
                                    <th>신청일</th>
                                    <th>신청자</th>
                                    <th>종류</th>
                                    <th className="text-end">금액</th>
                                    <th>사유</th>
                                    <th style={{ width: '150px' }}>처리</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingRequests.map(req => (
                                    <tr key={req.benefitId}>
                                        <td>{req.requestDate}</td>
                                        <td>{req.employeeName} ({req.empId})</td>
                                        <td>{req.benefitTypeName}</td>
                                        <td className="text-end">{req.amount.toLocaleString()} 원</td>
                                        <td>{req.description}</td>
                                        <td>
                                            <Button 
                                                variant="success" 
                                                size="sm" 
                                                className="me-2"
                                                onClick={() => handleProcessRequest(req.benefitId, 'APPROVED')}
                                            >
                                                승인
                                            </Button>
                                            <Button 
                                                variant="danger" 
                                                size="sm"
                                                onClick={() => handleProcessRequest(req.benefitId, 'REJECTED')}
                                            >
                                                반려
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    ) : (
                        <Alert variant="info">현재 결재 대기 중인 신청 내역이 없습니다.</Alert>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
};

export default BenefitManagementPage;