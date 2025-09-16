import React, { useState, useEffect } from 'react';
import { Table, Form, Button, Card, InputGroup, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const SalaryStandardsPage = () => {
    const [employees, setEmployees] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    //  추가: 수정된 직원의 ID를 추적하기 위한 Set 
    const [modifiedEmployees, setModifiedEmployees] = useState(new Set());

    useEffect(() => {
        const fetchEmployees = async () => {
            setIsLoading(true);
            try {
                const response = await axios.get('http://localhost:8586/api/organization/employees', { withCredentials: true });
                const employeesWithSalary = response.data.map(emp => ({
                    ...emp,
                    annualSalary: emp.annualSalary || 0
                }));
                setEmployees(employeesWithSalary);
            } catch (error) {
                toast.error("직원 정보를 불러오는 데 실패했습니다.");
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchEmployees();
    }, []);

    const handleSalaryChange = (empId, value) => {
        if (value && !/^\d*$/.test(value)) {
            return;
        }

        setEmployees(employees.map(emp => 
            emp.empId === empId ? { ...emp, annualSalary: value } : emp
        ));
        
        setModifiedEmployees(prev => new Set(prev).add(empId));
    };

    const handleSaveAllChanges = async () => {
        if (modifiedEmployees.size === 0) {
            toast.info("변경된 내용이 없습니다.");
            return;
        }

        const employeesToSave = employees.filter(emp => modifiedEmployees.has(emp.empId));
        
        const savePromises = employeesToSave.map(emp => {
            return axios.put(`http://localhost:8586/api/organization/employees/${emp.empId}/salary`, 
                { annualSalary: Number(emp.annualSalary) || 0 }, 
                { withCredentials: true }
            );
        });

        try {
            await Promise.all(savePromises);
            toast.success(`${employeesToSave.length}명의 직원 정보가 성공적으로 저장되었습니다.`);
            setModifiedEmployees(new Set()); // 저장 후 변경 목록 초기화
        } catch (error) {
            toast.error("일부 정보 저장에 실패했습니다. 다시 시도해 주세요.");
            console.error(error);
        }
    };

    if (isLoading) {
        return (
            <div className="text-center p-5">
                <Spinner animation="border" />
                <p className="mt-2">직원 정보를 불러오는 중...</p>
            </div>
        );
    }

    return (
        <Card>
            <Card.Header as="h5" className="fw-bold d-flex justify-content-between align-items-center">
                급여 기준 정보 관리 (연봉)
                <Button 
                    variant="success" 
                    onClick={handleSaveAllChanges}
                    disabled={modifiedEmployees.size === 0}
                >
                    변경된 내용 모두 저장
                </Button>
            </Card.Header>
            <Card.Body>
                {employees.length === 0 ? (
                    <Alert variant="info">등록된 직원이 없습니다.</Alert>
                ) : (
                    <Table bordered hover responsive>
                        <thead>
                            <tr>
                                <th>사번</th>
                                <th>이름</th>
                                <th>부서</th>
                                <th>직책</th>
                                <th style={{width: '300px'}}>연봉</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employees.map(emp => (
                                <tr key={emp.empId} style={{ backgroundColor: modifiedEmployees.has(emp.empId) ? '#fff3cd' : 'transparent' }}>
                                    <td>{emp.empId}</td>
                                    <td>{emp.empName}</td>
                                    <td>{emp.deptName}</td>
                                    <td>{emp.empPosition}</td>
                                    <td>
                                        <InputGroup>
                                            <Form.Control 
                                                type="text"
                                                value={Number(emp.annualSalary).toLocaleString()} 
                                                onChange={(e) => {
                                                    const value = e.target.value.replace(/,/g, ''); 
                                                    handleSalaryChange(emp.empId, value);
                                                }}
                                                placeholder="연봉 입력"
                                            />
                                            <InputGroup.Text>원</InputGroup.Text>
                                        </InputGroup>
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

export default SalaryStandardsPage;