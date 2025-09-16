import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, Table, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const LeaveRequestPage = () => {
    const [formData, setFormData] = useState({
        attendanceList: '',
        attendanceDate: '',
        etc: '',
        startTime: '',
        endTime: '',
    });
    
    const [myRequests, setMyRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [leaveInfo, setLeaveInfo] = useState({
        totalAnnualLeave: 0,
        usedAnnualLeave: 0,
        remainingAnnualLeave: 0
    });

    const BASE_URL = 'http://localhost:8586/api/hr/attendance';

    const fetchMyRequests = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(`${BASE_URL}/my-requests`, {
                withCredentials: true,
            });
            setMyRequests(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("내 신청 내역을 불러오는 데 실패했습니다:", error);
            toast.error("내 신청 내역을 불러오는 데 실패했습니다.");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchLeaveInfo = async () => {
        try {
            const response = await axios.get(`${BASE_URL}/annual-leave-info`, {
                withCredentials: true,
            });
            const { totalAnnualLeave, usedAnnualLeave } = response.data;
            setLeaveInfo({
                totalAnnualLeave: totalAnnualLeave,
                usedAnnualLeave: usedAnnualLeave,
                remainingAnnualLeave: totalAnnualLeave - usedAnnualLeave
            });
        } catch (error) {
            console.error("연차 정보를 불러오는 데 실패했습니다:", error);
            setLeaveInfo({ totalAnnualLeave: 0, usedAnnualLeave: 0, remainingAnnualLeave: 0 });
        }
    };

    useEffect(() => {
        fetchMyRequests();
        fetchLeaveInfo();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        setFormData(prev => {
            const newFormData = { ...prev, [name]: value };
            if (name === 'attendanceList') {
                if (value !== '오전반차' && value !== '오후반차') {
                    newFormData.startTime = '';
                    newFormData.endTime = '';
                }
            }
            return newFormData;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (['오전반차', '오후반차'].includes(formData.attendanceList) && (!formData.startTime || !formData.endTime)) {
            toast.warn('반차의 시작 시간과 종료 시간을 모두 선택해주세요.');
            return;
        }

        if (!formData.attendanceList || !formData.attendanceDate) {
            toast.warn('휴가 종류와 날짜를 모두 선택해주세요.');
            return;
        }
        
        try {
            const payload = {
                ...formData,
            };
            
            const response = await axios.post(`${BASE_URL}/request`, payload, {
                withCredentials: true,
            });
            toast.success(response.data);
            
            fetchMyRequests();
            fetchLeaveInfo();
            
            setFormData({
                attendanceList: '',
                attendanceDate: '',
                etc: '',
                startTime: '',
                endTime: '',
            });
        } catch (error) {
            const errorMsg = error.response?.data || '신청에 실패했습니다. 다시 시도해주세요.';
            toast.error(errorMsg);
            console.error("휴가 신청 실패:", error);
        }
    };

    const handleCancelRequest = async (attendanceCode) => {
        if (!window.confirm('정말로 이 신청을 취소하시겠습니까?')) {
            return;
        }

        try {
            await axios.post(
                `${BASE_URL}/cancel/${attendanceCode}`,
                {},
                { withCredentials: true }
            );
            toast.success("신청이 성공적으로 취소되었습니다.");
            fetchMyRequests();
            fetchLeaveInfo();
        } catch (error) {
            console.error("신청 취소 실패:", error);
            const errorMsg = error.response?.data || "신청 취소에 실패했습니다.";
            toast.error(errorMsg);
        }
    };
    
    return (
        <Container fluid>
            <h4>휴가 신청서</h4>
            <hr />
            <Row className="justify-content-center">
                <Col md={8}>
                    <Card>
                        <Card.Header as="h5">신청 정보 입력</Card.Header>
                        <Card.Body>
                            <p className="mb-4">
                                <span className="me-3">총 연차: <strong>{leaveInfo.totalAnnualLeave}일</strong></span>
                                <span className="me-3">사용 연차: <strong>{leaveInfo.usedAnnualLeave}일</strong></span>
                                <span>남은 연차: <strong>{leaveInfo.remainingAnnualLeave}일</strong></span>
                            </p>
                            <Form onSubmit={handleSubmit}>
                                <Row>
                                    <Col md={4}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>휴가 종류</Form.Label>
                                            <Form.Select 
                                                name="attendanceList" 
                                                value={formData.attendanceList} 
                                                onChange={handleChange} 
                                                required
                                            >
                                                <option value="">종류를 선택하세요</option>
                                                <option value="연차">연차</option>
                                                <option value="오전반차">오전반차</option>
                                                <option value="오후반차">오후반차</option>
                                                <option value="시간연차">시간연차</option>
                                                <option value="병가">병가</option>
                                                <option value="경조사">경조사</option>
                                                <option value="기타">기타</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                    <Col md={4}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>날짜</Form.Label>
                                            <Form.Control 
                                                type="date" 
                                                name="attendanceDate" 
                                                value={formData.attendanceDate} 
                                                onChange={handleChange} 
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    {['오전반차', '오후반차'].includes(formData.attendanceList) && (
                                        <>
                                            <Col md={4}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>시작 시간</Form.Label>
                                                    <Form.Control
                                                        type="time"
                                                        name="startTime"
                                                        value={formData.startTime}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                </Form.Group>
                                            </Col>
                                            <Col md={4}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>종료 시간</Form.Label>
                                                    <Form.Control
                                                        type="time"
                                                        name="endTime"
                                                        value={formData.endTime}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </>
                                    )}
                                     {formData.attendanceList === '시간연차' && (
                                        <>
                                            <Col md={4}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>시작 시간</Form.Label>
                                                    <Form.Control
                                                        type="time"
                                                        name="startTime"
                                                        value={formData.startTime}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                </Form.Group>
                                            </Col>
                                            <Col md={4}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>종료 시간</Form.Label>
                                                    <Form.Control
                                                        type="time"
                                                        name="endTime"
                                                        value={formData.endTime}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </>
                                    )}
                                </Row>
                                <Form.Group className="mb-3">
                                    <Form.Label>사유</Form.Label>
                                    <Form.Control 
                                        as="textarea" 
                                        rows={3}
                                        name="etc"
                                        value={formData.etc}
                                        onChange={handleChange}
                                        placeholder="휴가 사유를 입력하세요." 
                                    />
                                </Form.Group>
                                
                                <div className="d-grid gap-2">
                                    <Button 
                                        type="submit" 
                                        variant="primary"
                                    >
                                        신청하기
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <div className="mt-5">
                <h4>내 신청 현황</h4>
                <hr />
                <Card>
                    <Card.Header as="h5">신청 내역</Card.Header>
                    <Card.Body>
                        <Table striped bordered hover responsive>
                            <thead>
                                <tr>
                                    <th>휴가 종류</th>
                                    <th>휴가 날짜</th>
                                    <th>사유</th>
                                    <th>상태</th>
                                    <th>관리</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr><td colSpan="5" className="text-center">내역을 불러오는 중입니다...</td></tr>
                                ) : myRequests.length > 0 ? (
                                    myRequests.map((req, index) => (
                                        <tr key={req.attendanceCode || index}>
                                            <td>{req.attendanceList}</td>
                                            <td>{req.attendanceDate}</td>
                                            <td>{req.etc}</td>
                                            <td>{req.status}</td>
                                            <td>
                                                {req.status === 'PENDING' && (
                                                    <Button 
                                                        variant="danger"
                                                        size="sm" 
                                                        onClick={() => handleCancelRequest(req.attendanceCode)}
                                                    >
                                                        취소
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="5" className="text-center">신청 내역이 없습니다.</td></tr>
                                )}
                            </tbody>
                        </Table>
                    </Card.Body>
                </Card>
            </div>
        </Container>
    );
};

export default LeaveRequestPage;