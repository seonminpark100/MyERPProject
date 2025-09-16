import React, { useState } from 'react';
import { Container, Card, Form, Button, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const OvertimePage = () => {
    const [formData, setFormData] = useState({
        overtimeDate: '',
        overtimeStartTime: '',
        overtimeEndTime: '',
        overtimeReason: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.overtimeDate || !formData.overtimeStartTime || !formData.overtimeEndTime) {
            toast.warn('날짜와 시간을 모두 입력해주세요.');
            return;
        }

        try {
            const response = await axios.post('http://localhost:8586/api/hr/attendance/overtime/request', formData, {
                withCredentials: true,
            });
            toast.success(response.data || '초과근무 신청이 완료되었습니다.');
            setFormData({
                overtimeDate: '',
                overtimeStartTime: '',
                overtimeEndTime: '',
                overtimeReason: '',
            });
        } catch (error) {
            const errorMsg = error.response?.data?.message || '초과근무 신청에 실패했습니다. 다시 시도해주세요.';
            toast.error(errorMsg);
            console.error("초과근무 신청 실패:", error);
        }
    };

    return (
        <Container fluid>
            <h4>초과근무 신청서</h4>
            <hr />
            <Row className="justify-content-center">
                <Col md={8}>
                    <Card>
                        <Card.Header as="h5">초과근무 정보 입력</Card.Header>
                        <Card.Body>
                            <Form onSubmit={handleSubmit}>
                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>날짜</Form.Label>
                                            <Form.Control 
                                                type="date" 
                                                name="overtimeDate" 
                                                value={formData.overtimeDate} 
                                                onChange={handleChange} 
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={3}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>시작 시간</Form.Label>
                                            <Form.Control 
                                                type="time" 
                                                name="overtimeStartTime" 
                                                value={formData.overtimeStartTime} 
                                                onChange={handleChange}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={3}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>종료 시간</Form.Label>
                                            <Form.Control 
                                                type="time" 
                                                name="overtimeEndTime" 
                                                value={formData.overtimeEndTime} 
                                                onChange={handleChange}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Form.Group className="mb-3">
                                    <Form.Label>사유</Form.Label>
                                    <Form.Control 
                                        as="textarea" 
                                        rows={3}
                                        name="overtimeReason"
                                        value={formData.overtimeReason}
                                        onChange={handleChange}
                                        placeholder="초과근무 사유를 입력하세요." 
                                    />
                                </Form.Group>
                                
                                <div className="d-grid gap-2">
                                    <Button 
                                        type="submit" 
                                        variant="primary"
                                        size="lg"
                                    >
                                        신청하기
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default OvertimePage;
