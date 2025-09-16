import React, { useState, useEffect, useCallback } from 'react';
import { Container, Card, Button, Spinner, Row, Col, Accordion, Table, ListGroup, Badge } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const ApprovalPage = () => {
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchApprovalTasks = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axios.get('/api/approvals/my-tasks', { withCredentials: true });
            setTasks(response.data);
        } catch (error) {
            console.error("결재 목록 조회에 실패했습니다.", error);
            toast.error("결재 목록을 불러오는 데 실패했습니다.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchApprovalTasks();
    }, [fetchApprovalTasks]);

    const handleApproval = async (slipId, isApproved) => {
        const action = isApproved ? 'approve' : 'reject';
        const actionText = isApproved ? '승인' : '반려';
        
        try {
            await axios.post(`/api/approvals/${slipId}/${action}`, {}, { withCredentials: true });
            toast.success(`전표가 성공적으로 ${actionText}되었습니다.`);
            fetchApprovalTasks(); // 처리 후 목록 새로고침
        } catch (error) {
            console.error(`전표 ${actionText} 처리에 실패했습니다.`, error);
            toast.error(error.response?.data?.message || "처리 중 오류가 발생했습니다.");
        }
    };

    // 결재 상태에 따라 다른 색상의 배지를 보여주는 함수
    const renderApprovalStatusBadge = (status) => {
        const variants = { APPROVED: 'success', PENDING: 'warning', REJECTED: 'danger', WAITING: 'secondary' };
        const text = { APPROVED: '승인', PENDING: '결재 대기', REJECTED: '반려', WAITING: '후순위 대기' };
        return <Badge bg={variants[status] || 'secondary'}>{text[status] || status}</Badge>;
    };

    if (isLoading) {
        return <Container className="d-flex justify-content-center mt-5"><Spinner animation="border" /></Container>;
    }

    return (
        <Container>
            <h2 className="my-4">내 결재함</h2>
            {tasks.length === 0 ? (
                <Card body className="text-center">결재할 문서가 없습니다.</Card>
            ) : (
                <Accordion alwaysOpen>
                    {tasks.map((task, index) => (
                        <Accordion.Item eventKey={index.toString()} key={task.slipId}>
                            <Accordion.Header>
                                <div className="w-100 d-flex justify-content-between align-items-center pe-3">
                                    <div>
                                        <span className="fw-bold">{task.description}</span>
                                        <small className="ms-2 text-muted"> (상신자: {task.authorName})</small>
                                    </div>
                                    <Badge bg="primary">{task.totalAmount.toLocaleString()} 원</Badge>
                                </div>
                            </Accordion.Header>
                            <Accordion.Body>
                                <Row className="mb-4">
                                    <Col>
                                        <h5>전표 정보</h5>
                                        <p className="mb-1"><strong>거래일:</strong> {task.transactionDate}</p>
                                        <p className="mb-1"><strong>총 금액:</strong> {task.totalAmount.toLocaleString()} 원</p>
                                    </Col>
                                    <Col xs="auto" className="d-flex align-items-end">
                                        <Button variant="success" className="me-2" onClick={() => handleApproval(task.slipId, true)}>승인</Button>
                                        <Button variant="danger" onClick={() => handleApproval(task.slipId, false)}>반려</Button>
                                    </Col>
                                </Row>

                                <h5 className="mt-3">상세 거래 내역</h5>
                                <Table striped bordered hover responsive size="sm">
                                    <thead>
                                        <tr>
                                            <th>계정과목</th>
                                            <th>상세 적요</th>
                                            <th className="text-end">차변 (원)</th>
                                            <th className="text-end">대변 (원)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {task.items && task.items.map((item, itemIndex) => (
                                            <tr key={item.id || itemIndex}>
                                                <td>{item.accountName}</td>
                                                <td>{item.description}</td>
                                                <td className="text-end">{item.debit ? item.debit.toLocaleString() : '-'}</td>
                                                <td className="text-end">{item.credit ? item.credit.toLocaleString() : '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>

                                <h5 className="mt-4">결재선 정보</h5>
                                <ListGroup>
                                    {task.approvalLines && [...task.approvalLines] 
                                        .sort((a, b) => a.approvalOrder - b.approvalOrder)
                                        .map(line => (
                                            <ListGroup.Item key={line.approverId + line.approvalOrder} className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <span className="fw-bold">{line.approverName}</span>
                                                    <small className="ms-2 text-muted">({line.approvalType})</small>
                                                    {line.approvedAt && <small className="ms-2 text-muted">- {new Date(line.approvedAt).toLocaleString()}</small>}
                                                </div>
                                                {renderApprovalStatusBadge(line.status)}
                                            </ListGroup.Item>
                                    ))}
                                </ListGroup>
                            </Accordion.Body>
                        </Accordion.Item>
                    ))}
                </Accordion>
            )}
        </Container>
    );
};

export default ApprovalPage;