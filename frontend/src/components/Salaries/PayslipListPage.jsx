import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Form, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

// onReusePayslip prop을 제거했습니다.
const PayslipListPage = () => {
    const [payslips, setPayslips] = useState([]);
    const [selectedPayslips, setSelectedPayslips] = useState(new Set());
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchAllPayslips();
    }, []);

    const fetchAllPayslips = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get('http://localhost:8586/api/salaries/all', { withCredentials: true });
            setPayslips(response.data);
        } catch (error) {
            console.error("Error fetching all payslips:", error);
            toast.error("명세서 목록을 불러오는 데 실패했습니다.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelect = (salaryCode) => {
        setSelectedPayslips(prev => {
            const newSelection = new Set(prev);
            if (newSelection.has(salaryCode)) {
                newSelection.delete(salaryCode);
            } else {
                newSelection.add(salaryCode);
            }
            return newSelection;
        });
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedPayslips(new Set(payslips.map(p => p.salaryCode)));
        } else {
            setSelectedPayslips(new Set());
        }
    };

    const handleBatchProcess = async () => {
        if (selectedPayslips.size === 0) {
            toast.warn("지급할 명세서를 먼저 선택해주세요.");
            return;
        }
        if (!window.confirm(`${selectedPayslips.size}건의 급여를 일괄 지급 처리하시겠습니까?`)) return;

        try {
            await axios.post('http://localhost:8586/api/salaries/process-batch', Array.from(selectedPayslips), { withCredentials: true });
            toast.success("선택된 명세서가 성공적으로 지급 처리되었습니다.");
            fetchAllPayslips();
            setSelectedPayslips(new Set());
        } catch (error) {
            console.error("Error processing batch payslips:", error);
            toast.error("일괄 지급 처리에 실패했습니다.");
        }
    };

    const handleBatchReuse = async () => {
        if (selectedPayslips.size === 0) {
            toast.warn("재사용할 명세서를 먼저 선택해주세요.");
            return;
        }

        const newYearMonth = window.prompt("새로 생성할 급여의 지급년월을 입력하세요 (예: 2025-09):");
        if (!newYearMonth || !/^\d{4}-\d{2}$/.test(newYearMonth)) {
            toast.warn("올바른 지급년월을 입력해주세요. (예: 2025-09)");
            return;
        }

        try {
            const requestData = {
                salaryCodes: Array.from(selectedPayslips),
                newYearMonth: newYearMonth
            };
            const response = await axios.post('http://localhost:8586/api/salaries/reuse-batch', requestData, { withCredentials: true });
            
            const result = response.data;
            const createdCount = result.created.length;
            const manualCount = result.manual_processing_required.length;

            toast.success(`${createdCount}개의 급여 명세서가 성공적으로 자동 생성되었습니다.`);
            if (manualCount > 0) {
                const manualEmployeeNames = result.manual_processing_required.map(code => payslips.find(p => p.salaryCode === code)?.employeeName || code).join(', ');
                toast.warn(`${manualCount}개의 명세서(${manualEmployeeNames})는 오버타임이 있어 수동 처리가 필요합니다.`);
                
                setSelectedPayslips(prev => {
                    const newSelection = new Set(prev);
                    result.manual_processing_required.forEach(code => newSelection.delete(code));
                    return newSelection;
                });
            } else {
                setSelectedPayslips(new Set());
            }

            fetchAllPayslips();
        } catch (error) {
            console.error("일괄 재사용 실패:", error);
            const errorMsg = error.response?.data?.message || '일괄 재사용 처리에 실패했습니다.';
            toast.error(errorMsg);
        }
    };

    const handleDelete = async (salaryCode) => {
        if (window.confirm('정말 이 명세서를 삭제하시겠습니까?')) {
            try {
                await axios.delete(`http://localhost:8586/api/salaries/${salaryCode}`, { withCredentials: true });
                toast.success('명세서가 성공적으로 삭제되었습니다.');
                fetchAllPayslips();
            } catch (error) {
                console.error('명세서 삭제 실패:', error);
                toast.error('명세서 삭제에 실패했습니다.');
            }
        }
    };

    if (isLoading) return <div className="text-center p-5"><Spinner animation="border" /></div>;

    return (
        <Card>
            <Card.Header as="h4" className="d-flex justify-content-between align-items-center fw-bold">
                <span>명세서 목록</span>
                <div>
                    <Button variant="info" onClick={handleBatchReuse} disabled={selectedPayslips.size === 0} className="me-2">
                        선택 항목 일괄 자동 생성
                    </Button>
                    <Button variant="primary" onClick={handleBatchProcess} disabled={selectedPayslips.size === 0}>
                        선택 항목 일괄 지급
                    </Button>
                </div>
            </Card.Header>
            <Card.Body>
                {payslips.length === 0 ? (
                    <Alert variant="info">명세서가 없습니다.</Alert>
                ) : (
                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th><Form.Check type="checkbox" onChange={handleSelectAll} checked={payslips.length > 0 && selectedPayslips.size === payslips.length} /></th>
                                <th>지급년월</th>
                                <th>사번</th>
                                <th>이름</th>
                                <th className="text-end">지급 총액</th>
                                <th className="text-end">공제 총액</th>
                                <th className="text-end">실지급액</th>
                                <th>관리</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payslips.map(p => (
                                <tr key={p.salaryCode}>
                                    <td><Form.Check type="checkbox" checked={selectedPayslips.has(p.salaryCode)} onChange={() => handleSelect(p.salaryCode)} /></td>
                                    <td>{p.paymentYearMonth}</td>
                                    <td>{p.empId}</td>
                                    <td>{p.employeeName || 'N/A'}</td>
                                    <td className="text-end">{p.salaryTotalAmount.toLocaleString()} 원</td>
                                    <td className="text-end">{p.totalDeduction.toLocaleString()} 원</td>
                                    <td className="text-end fw-bold">{p.netPay.toLocaleString()} 원</td>
                                    <td>
                                        <Button 
                                            variant="danger" 
                                            size="sm" 
                                            onClick={() => handleDelete(p.salaryCode)}
                                        >
                                            삭제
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

export default PayslipListPage;