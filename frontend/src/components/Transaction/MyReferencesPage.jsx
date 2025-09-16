import React, { useState, useEffect, useCallback } from 'react';
import { Container, Card, Spinner, Badge, ListGroup } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const MyReferencesPage = () => {
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchMyReferences = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axios.get('/api/accounting/transactions/my-references', { withCredentials: true });
            if (Array.isArray(response.data)) {
                setTransactions(response.data);
            } else {
                setTransactions([]);
            }
        } catch (error) {
            console.error("참조 문서 목록 조회에 실패했습니다.", error);
            toast.error("참조 문서를 불러오는 데 실패했습니다.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMyReferences();
    }, [fetchMyReferences]);

    // 결재 상태에 따라 배지를 보여주는 함수 (재사용)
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
            <h2 className="my-4">참조 문서 목록</h2>
            {transactions.length === 0 ? (
                <Card body className="text-center">참조할 문서가 없습니다.</Card>
            ) : (
                transactions.map(tx => (
                    <Card key={tx.id} className="mb-3">
                        <Card.Header as="h5" className="d-flex justify-content-between align-items-center">
                            {tx.description}
                            {getStatusBadge(tx.status)}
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

export default MyReferencesPage;
