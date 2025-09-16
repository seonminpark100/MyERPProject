import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const LeaveManagement = () => {
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [overtimeRequests, setOvertimeRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchPendingRequests = async () => {
        setIsLoading(true);
        try {
            // Corrected API endpoint for pending leave requests
            const leaveResponse = await axios.get(
                `http://localhost:8586/api/hr/attendance/pending-requests`,
                { withCredentials: true }
            );
            setLeaveRequests(leaveResponse.data);

            // Corrected API endpoint for pending overtime requests
            const overtimeResponse = await axios.get(
                `http://localhost:8586/api/hr/attendance/overtime/pending-requests`,
                { withCredentials: true }
            );
            setOvertimeRequests(overtimeResponse.data);

        } catch (error) {
            console.error("Failed to fetch pending requests:", error);
            const errorMessage = error.response?.data?.message || "결재 대기 목록을 불러오는 데 실패했습니다.";
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };
    
    useEffect(() => {
        fetchPendingRequests();
    }, []);

    const handleProcessRequest = async (id, type, status) => {
        const confirmMessage = `선택한 신청을 '${status === 'APPROVED' ? '승인' : '반려'}'하시겠습니까?`;
        if (!window.confirm(confirmMessage)) {
            return;
        }

        try {
            if (type === 'attendance') {
                await axios.post(
                    `http://localhost:8586/api/hr/attendance/process/${id}`, 
                    { status }, 
                    { withCredentials: true }
                );
                setLeaveRequests(prev => prev.filter(req => req.attendanceCode !== id));
            } else if (type === 'overtime') {
                await axios.post(
                    `http://localhost:8586/api/hr/attendance/overtime/process/${id}`, 
                    null, 
                    { 
                        params: { status },
                        withCredentials: true 
                    }
                );
                setOvertimeRequests(prev => prev.filter(req => req.id !== id));
            }
            toast.success("성공적으로 처리되었습니다.");
        } catch (error) {
            console.error("Failed to process request:", error);
            const errorMsg = error.response?.data?.message || "처리 중 오류가 발생했습니다.";
            toast.error(errorMsg);
        }
    };

    if (isLoading) {
        return <div className="text-center py-5"><Spinner animation="border" /></div>;
    }

    const safeLeaveRequests = Array.isArray(leaveRequests) ? leaveRequests : [];
    const safeOvertimeRequests = Array.isArray(overtimeRequests) ? overtimeRequests : [];
    const allRequests = [...safeLeaveRequests, ...safeOvertimeRequests];

    return (
        <Card>
            <Card.Header as="h4" className="fw-bold">휴가/초과근무 신청 결재</Card.Header>
            <Card.Body>
                {allRequests.length === 0 ? (
                    <Alert variant="info">처리 대기중인 신청 내역이 없습니다.</Alert>
                ) : (
                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th>신청자</th>
                                <th>유형</th>
                                <th>기간</th>
                                <th>사유</th>
                                <th>처리</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allRequests.map(req => (
                                <tr key={req.attendanceCode || req.id}>
                                    <td>{req.requesterName || req.employeeName}</td>
                                    <td>{req.attendanceList || '초과근무'}</td>
                                    <td>
                                        {req.overtimeDate 
                                            ? `${req.overtimeDate} (${req.startTime} ~ ${req.endTime})`
                                            : `${req.attendanceDate}`}
                                    </td>
                                    <td>{req.etc || req.reason}</td>
                                    <td style={{ minWidth: '150px' }}>
                                        <Button variant="success" size="sm" className="me-2"
                                            onClick={() => handleProcessRequest(req.attendanceCode || req.id, req.attendanceCode ? 'attendance' : 'overtime', 'APPROVED')}>
                                                승인
                                        </Button>
                                        <Button variant="danger" size="sm"
                                            onClick={() => handleProcessRequest(req.attendanceCode || req.id, req.attendanceCode ? 'attendance' : 'overtime', 'REJECTED')}>
                                                반려
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </Card.Body>
        </Card>
    );
};

export default LeaveManagement;