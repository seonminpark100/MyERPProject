import React, { useState, useEffect, useCallback } from 'react';
import { Container, Card, Badge, ListGroup, Spinner, Button } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const MySubmissionsPage = () => {
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchMyTransactions = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axios.get('/api/accounting/transactions/my-submissions', { withCredentials: true });
            if (Array.isArray(response.data)) {
                setTransactions(response.data);
            } else {
                console.error("API did not return an array:", response.data);
                setTransactions([]); 
            }
        } catch (error) {
            console.error("전표 목록 조회에 실패했습니다.", error);
            toast.error("전표 목록을 불러오는 데 실패했습니다.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMyTransactions();
    }, [fetchMyTransactions]);

    const handleCancel = async (slipId) => {
        if (!window.confirm('정말 이 전표의 상신을 취소하시겠습니까?')) {
            return;
        }

        try {
            await axios.put(`/api/accounting/transactions/${slipId}/cancel`, {}, { withCredentials: true });
            toast.success('전표 상신이 성공적으로 취소되었습니다.');
            fetchMyTransactions();
        } catch (error) {
            console.error("상신 취소 실패:", error);
            toast.error(error.response?.data?.message || '상신 취소에 실패했습니다.');
        }
    };

    const getStatusBadge = (status) => {
        if (status === 'APPROVED') return <Badge bg="success">승인</Badge>;
        if (status === 'REJECTED') return <Badge bg="danger">반려</Badge>;
        if (status === 'CANCELED') return <Badge bg="secondary">취소</Badge>;
        if (status === 'WAITING') return <Badge bg="secondary">대기</Badge>;
        if (status === 'PENDING') return <Badge bg="warning" text="dark">결재 대기</Badge>;
        return <Badge bg="secondary">{status}</Badge>;
    };

    if (isLoading) {
        return <Container className="d-flex justify-content-center mt-5"><Spinner animation="border" /></Container>;
    }

    return (
        <Container>
            <h2 className="my-4">내가 상신한 전표 목록</h2>
            {transactions.length === 0 ? (
                <Card body className="text-center">상신한 전표가 없습니다.</Card>
            ) : (
                transactions.map(tx => (
                    <Card key={tx.id} className="mb-3">
                        <Card.Header as="h5" className="d-flex justify-content-between align-items-center">
                            {tx.description}
                            <div>
                                {getStatusBadge(tx.status)}
                                {(tx.status === 'PENDING' || tx.status === 'WAITING') && (
                                    <Button variant="outline-danger" size="sm" className="ms-2" onClick={() => handleCancel(tx.id)}>
                                        상신 취소
                                    </Button>
                                )}
                            </div>
                        </Card.Header>
                        <Card.Body>
                            <Card.Text className="mb-3">
                                <strong>거래일:</strong> {tx.transactionDate} | <strong>총 금액:</strong> {tx.totalAmount?.toLocaleString()}원
                            </Card.Text>
                            <h6>결재선 정보</h6>
                            <ListGroup horizontal className="flex-wrap">
                                {tx.approvalLines?.map(line => (
                                    <ListGroup.Item key={line.approverId} className="d-flex flex-column align-items-center p-2 me-2 mb-2">
                                        <div className="fw-bold">{line.approverName}</div>
                                        <div>{getStatusBadge(line.status)}</div>
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        </Card.Body>
                    </Card>
                ))
            )}
        </Container>
    );
};

export default MySubmissionsPage;
