import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const ReusePayslipPage = ({ empId, yearMonth, onReuseSuccess }) => {
    const [pastPayslips, setPastPayslips] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    // '급여 생성' 탭에서 사원이 선택될 때마다 과거 급여 내역을 다시 불러옵니다.
    useEffect(() => {
        const fetchPastPayslips = async () => {
            setIsLoading(true);
            try {
                const response = await axios.get(`http://localhost:8586/api/salaries/employee/${empId}/all`, { withCredentials: true });
                setPastPayslips(response.data);
            } catch (error) {
                console.error("Error fetching past payslips:", error);
                toast.error("과거 급여 내역을 불러오는 데 실패했습니다.");
                setPastPayslips([]);
            } finally {
                setIsLoading(false);
            }
        };

        if (empId) {
            fetchPastPayslips();
        } else {
            setPastPayslips([]); // 사원이 선택 해제되면 목록을 비웁니다.
        }
    }, [empId]); 

    const handleReuse = async (salaryCode) => {
        if (!window.confirm(`선택한 내역으로 ${yearMonth}월 급여를 생성하시겠습니까?`)) return;

        try {
            const response = await axios.post(`http://localhost:8586/api/salaries/reuse/${salaryCode}`, 
                { newYearMonth: yearMonth },
                { withCredentials: true }
            );
            const newPayslipData = response.data;
            toast.success("급여 내역을 성공적으로 복사했습니다. '급여 생성' 탭에서 확인하세요.");
            onReuseSuccess(newPayslipData); // 부모에게 성공 사실과 새 데이터를 알림
        } catch (error) {
            console.error("Error reusing payslip:", error);
            toast.error("내역 재사용에 실패했습니다.");
        }
    };

    if (!empId) {
        return <Alert variant="info">먼저 '급여 생성' 탭에서 사원을 선택해주세요.</Alert>;
    }

    if (isLoading) return <div className="text-center p-5"><Spinner animation="border" /></div>;
    
    return (
        <Card>
            <Card.Header as="h4" className="fw-bold">이전 급여 내역 재사용</Card.Header>
            <Card.Body>
                {pastPayslips.length === 0 ? (
                    <Alert variant="warning">선택된 사원의 이전 급여 내역이 없습니다.</Alert>
                ) : (
                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th>지급년월</th>
                                <th className="text-end">실지급액</th>
                                <th>작업</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pastPayslips.map(p => (
                                <tr key={p.salaryCode}>
                                    <td>{p.paymentYearMonth}</td>
                                    <td className="text-end fw-bold">{p.netPay.toLocaleString()} 원</td>
                                    <td>
                                        <Button variant="success" size="sm" onClick={() => handleReuse(p.salaryCode)}>
                                            이 내역 재사용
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

export default ReusePayslipPage;

