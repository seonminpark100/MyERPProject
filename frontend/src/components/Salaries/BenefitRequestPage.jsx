import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, Table, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const BenefitRequestPage = () => {
    const [formData, setFormData] = useState({
        benefitTypeId: '',
        description: '',
    });
    const [selectedAmount, setSelectedAmount] = useState(0);
    const [benefitTypes, setBenefitTypes] = useState([]);
    const [myRequests, setMyRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [typesResponse, requestsResponse] = await Promise.all([
                    axios.get('http://localhost:8586/api/benefits/types', { withCredentials: true }),
                    axios.get('http://localhost:8586/api/benefits/my', { withCredentials: true })
                ]);
                setBenefitTypes(typesResponse.data);
                setMyRequests(requestsResponse.data);
            } catch (error) {
                console.error("데이터를 불러오는 데 실패했습니다:", error);
                toast.error("데이터를 불러오는 데 실패했습니다.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    // 복리후생 종류 선택 시 기준 금액을 자동으로 설정하는 로직
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (name === 'benefitTypeId') {
            const selectedType = benefitTypes.find(type => type.typeId === Number(value));
            setSelectedAmount(selectedType ? selectedType.standardAmount : 0);
        }
    };
    
    const refetchMyRequests = async () => {
        try {
            const response = await axios.get('http://localhost:8586/api/benefits/my', { withCredentials: true });
            setMyRequests(response.data);
        } catch (error) {
            console.error("신청 내역 갱신에 실패했습니다:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.benefitTypeId) {
            toast.warn('복리후생 종류를 선택해주세요.');
            return;
        }

        setIsSubmitting(true);
        try {
            const requestData = {
                benefitTypeId: Number(formData.benefitTypeId),
                description: formData.description
            };

            const response = await axios.post('http://localhost:8586/api/benefits/request', requestData, {
                withCredentials: true,
            });

            toast.success(response.data);
            
            setFormData({ benefitTypeId: '', description: '' });
            setSelectedAmount(0); // 금액 초기화
            refetchMyRequests();

        } catch (error) {
            const errorMsg = error.response?.data || '신청에 실패했습니다. 다시 시도해주세요.';
            toast.error(errorMsg);
            console.error("복리후생 신청 실패:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusVariant = (status) => {
        switch (status) {
            case 'APPROVED': return 'text-primary';
            case 'PAID': return 'text-success';
            case 'REJECTED': return 'text-danger';
            case 'PENDING':
            default: return 'text-muted';
        }
    };

    if (isLoading) {
        return <div className="text-center p-5"><Spinner animation="border" /></div>;
    }

    return (
        <Container fluid>
            <Row>
                <Col md={6}>
                    <Card>
                        <Card.Header as="h4" className="fw-bold">복리후생 신청</Card.Header>
                        <Card.Body>
                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>복리후생 종류</Form.Label>
                                    <Form.Select 
                                        name="benefitTypeId" 
                                        value={formData.benefitTypeId} 
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">종류를 선택하세요</option>
                                        {benefitTypes.map(type => (
                                            <option key={type.typeId} value={type.typeId}>
                                                {type.typeName}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>금액 (원)</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        value={selectedAmount.toLocaleString()}
                                        readOnly 
                                        className="fw-bold bg-white text-dark" 
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>신청 사유</Form.Label>
                                    <Form.Control 
                                        as="textarea" 
                                        rows={4}
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="신청 사유를 간략하게 입력하세요." 
                                    />
                                </Form.Group>
                                
                                <div className="d-grid">
                                    <Button variant="primary" type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? '신청 중...' : '신청하기'}
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={6}>
                    <Card>
                        <Card.Header as="h4" className="fw-bold">내 신청 현황</Card.Header>
                        <Card.Body>
                            {myRequests.length > 0 ? (
                                <Table striped hover responsive size="sm">
                                    <thead>
                                        <tr>
                                            <th>신청일</th>
                                            <th>종류</th>
                                            <th className="text-end">금액</th>
                                            <th>상태</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {myRequests.map(req => (
                                            <tr key={req.benefitId}>
                                                <td>{req.requestDate}</td>
                                                <td>{req.benefitTypeName}</td>
                                                <td className="text-end">{req.amount.toLocaleString()} 원</td>
                                                <td>
                                                    <span className={`fw-bold ${getStatusVariant(req.status)}`}>
                                                        {req.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            ) : (
                                <Alert variant="info">아직 신청 내역이 없습니다.</Alert>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default BenefitRequestPage;