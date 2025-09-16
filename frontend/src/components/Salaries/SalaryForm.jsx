import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Form, Button, Row, Col, InputGroup, Card } from 'react-bootstrap';
import axios from 'axios';
import Select from 'react-select/async';
import { toast } from 'react-toastify';

const SalaryForm = ({ onCreate, isLoading, payslipToReuse, setPayslipToReuse }) => {
    const [empId, setEmpId] = useState('');
    const [employeeName, setEmployeeName] = useState('');
    const [employee, setEmployee] = useState(null);
    const [yearMonth, setYearMonth] = useState(new Date().toISOString().slice(0, 7));
    const [allowances, setAllowances] = useState([
        { id: uuidv4(), itemName: '기본급', amount: '0', isTaxable: 'Y' },
        { id: uuidv4(), itemName: '식대', amount: '200000', isTaxable: 'N' }
    ]);
    const [deductions, setDeductions] = useState([]);
    const [totals, setTotals] = useState({ totalAllowance: 0, totalDeduction: 0, netPay: 0 });
    const [companyContributions, setCompanyContributions] = useState({
        nationalPension: 0, healthInsurance: 0, employmentInsurance: 0, workersComp: 0, total: 0
    });

    useEffect(() => {
        const calculateTotals = () => {
            const totalAllowance = allowances.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
            const totalDeduction = deductions.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
            const netPay = totalAllowance - totalDeduction;
            setTotals({ totalAllowance, totalDeduction, netPay });
        };
        calculateTotals();
    }, [allowances, deductions]);

    useEffect(() => {
        const fetchAutomaticAllowances = async () => {
            setAllowances(prev => prev.filter(item => !item.isAutomatic));
            if (!empId || !yearMonth) return;

            try {
                const overtimeRes = await axios.get(`http://localhost:8586/api/hr/attendance/overtime?empId=${empId}&yearMonth=${yearMonth}`, { withCredentials: true });
                if (overtimeRes.data && overtimeRes.data.overtimePay > 0) {
                    const overtimeAllowance = {
                        id: uuidv4(), itemName: '연장근로수당', amount: String(overtimeRes.data.overtimePay), isTaxable: 'Y', isAutomatic: true
                    };
                    setAllowances(prev => [...prev, overtimeAllowance]);
                    toast.info(`연장근무 ${overtimeRes.data.totalOvertimeHours.toFixed(2)}시간 수당이 자동 추가되었습니다.`);
                }
                
                const benefitRes = await axios.get(`http://localhost:8586/api/benefits/payable?empId=${empId}`, { withCredentials: true });
                if (benefitRes.data && benefitRes.data.length > 0) {
                    const benefitAllowances = benefitRes.data.map(item => {
                        const { benefitTypeName, isTaxable, amount } = item;
                        return {
                            id: uuidv4(),
                            itemName: benefitTypeName,
                            amount: String(amount),
                            isTaxable: isTaxable,
                            isAutomatic: true
                        };
                    });
                    setAllowances(prev => {
                        const existingNonBenefitItems = prev.filter(item => !benefitAllowances.some(b => b.itemName === item.itemName));
                        return [...existingNonBenefitItems, ...benefitAllowances];
                    });
                    toast.info(`승인된 복리후생 항목(${benefitRes.data.length}건)이 자동 추가되었습니다.`);
                }
            } catch (err) {
                console.error("자동 계산 항목 조회 실패:", err);
                if (err.response?.status === 500) {
                    toast.error(err.response?.data || "자동 계산 항목 조회에 실패했습니다.");
                }
            }
        };
        fetchAutomaticAllowances();
    }, [empId, yearMonth]);

    useEffect(() => {
        const calculateIncomeTax = async () => {
            if (!employee || !employee.annualSalary || employee.annualSalary <= 0) {
                setDeductions(prev => prev.filter(item => item.itemName !== '소득세'));
                return;
            }
            try {
                const monthlyTaxableIncome = allowances.filter(item => item.isTaxable === 'Y').reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
                const annualTaxableIncome = monthlyTaxableIncome * 12;
                const response = await axios.get(`http://localhost:8586/api/salaries/tax-bracket?annualSalary=${annualTaxableIncome}`, { withCredentials: true });
                const taxBracket = response.data;
                const monthlyDeduction = Math.floor(taxBracket.deductionAmount / 12);
                let incomeTax = Math.floor((monthlyTaxableIncome * taxBracket.taxRate) - monthlyDeduction);
                incomeTax = Math.max(0, incomeTax);

                setDeductions(prevDeductions => {
                    const otherDeductions = prevDeductions.filter(item => item.itemName !== '소득세');
                    if (incomeTax > 0) {
                        otherDeductions.push({ 
                            id: uuidv4(), itemName: '소득세', amount: String(incomeTax), 
                            isTaxable: 'N'
                        });
                    }
                    return otherDeductions;
                });
            } catch (error) {
                setDeductions(prev => prev.filter(item => item.itemName !== '소득세'));
                console.error("소득세 자동 계산 실패:", error.response?.data || error.message);
            }
        };
        const debounce = setTimeout(calculateIncomeTax, 500);
        return () => clearTimeout(debounce);
    }, [allowances, employee]);
    
    useEffect(() => {
        if (payslipToReuse) {
            const allowancesFromPayslip = payslipToReuse.items.filter(item => item.itemType === '지급');
            const deductionsFromPayslip = payslipToReuse.items.filter(item => item.itemType === '공제');
            setEmpId(payslipToReuse.empId);
            setEmployeeName(payslipToReuse.employeeName);
            
            const fetchEmployeeData = async () => {
                try {
                    const res = await axios.get(`http://localhost:8586/api/organization/employees/${payslipToReuse.empId}`, { withCredentials: true });
                    setEmployee(res.data);
                } catch(e) { console.error(e); }
            };
            fetchEmployeeData();
            
            setAllowances(allowancesFromPayslip.map(item => ({ ...item, id: uuidv4(), amount: String(item.amount) })));
            setDeductions(deductionsFromPayslip.map(item => ({ ...item, id: uuidv4(), amount: String(item.amount) })));
            
            setPayslipToReuse(null); 
            toast.info("전월 명세서 데이터가 폼에 적용되었습니다. 지급년월을 확인해주세요.");
        }
    }, [payslipToReuse, setPayslipToReuse]);

    const loadEmployeeOptions = async (inputValue) => {
        if (!inputValue) return [];
        try {
            const response = await axios.get(`http://localhost:8586/api/organization/employees/search?name=${inputValue}`, { withCredentials: true });
            const employeeList = Array.isArray(response.data) ? response.data : [];
            return employeeList.map(emp => ({
                label: `${emp.empName} (${emp.empId}) - ${emp.deptName || '부서 없음'}`,
                value: emp.empId,
                employee: emp
            }));
        } catch (err) {
            console.error("사원 검색 실패:", err);
            return [];
        }
    };
    
    const handleEmployeeSelect = (selectedOption) => {
        if (selectedOption) {
            const selectedEmp = selectedOption.employee;
            setEmpId(selectedEmp.empId);
            setEmployeeName(selectedEmp.empName);
            setEmployee(selectedEmp);

            setAllowances([ 
                { id: uuidv4(), itemName: '기본급', amount: '0', isTaxable: 'Y' }, 
                { id: uuidv4(), itemName: '식대', amount: '200000', isTaxable: 'N' } 
            ]);
            setDeductions([]);

            const monthlyBaseSalary = selectedEmp.annualSalary ? Math.round(selectedEmp.annualSalary / 12) : 0;
            setAllowances(prev => prev.map(item => 
                item.itemName === '기본급' ? { ...item, amount: String(monthlyBaseSalary) } : item
            ));
        } else {
            setEmpId('');
            setEmployeeName('');
            setEmployee(null);
            setAllowances([
                { id: uuidv4(), itemName: '기본급', amount: '0', isTaxable: 'Y' },
                { id: uuidv4(), itemName: '식대', amount: '200000', isTaxable: 'N' }
            ]);
            setDeductions([]);
        }
    };

    const handleItemChange = (id, field, value, type) => {
        const updater = (items) => items.map(item => (item.id === id ? { ...item, [field]: value } : item));
        if (type === 'allowance') setAllowances(updater); else setDeductions(updater);
    };

    const handleAddItem = (type) => {
        const newItem = { id: uuidv4(), itemName: '', amount: '', isTaxable: 'Y' };
        if (type === 'allowance') setAllowances([...allowances, newItem]); else setDeductions([...deductions, newItem]);
    };

    const handleDeleteItem = (id, type) => {
        if (type === 'allowance') setAllowances(allowances.filter(item => item.id !== id)); else setDeductions(deductions.filter(item => item.id !== id));
    };

    const handleCalculateInsurances = () => {
        const taxableIncome = allowances.filter(item => item.isTaxable === 'Y').reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
        if (taxableIncome <= 0) {
            toast.warn('과세 대상 급여가 없어 계산할 수 없습니다.');
            return;
        }
        const nationalPension = Math.floor(taxableIncome * 0.045);
        const healthInsurance = Math.floor(taxableIncome * 0.03545);
        const employmentInsurance = Math.floor(taxableIncome * 0.009);
        
        setDeductions(prevDeductions => {
            const otherDeductions = prevDeductions.filter(item => 
                !['국민연금', '건강보험', '고용보험'].includes(item.itemName)
            );
            return [
                ...otherDeductions,
                { id: uuidv4(), itemName: '국민연금', amount: String(nationalPension), isTaxable: 'N' },
                { id: uuidv4(), itemName: '건강보험', amount: String(healthInsurance), isTaxable: 'N' },
                { id: uuidv4(), itemName: '고용보험', amount: String(employmentInsurance), isTaxable: 'N' }
            ];
        });

        const employerNationalPension = nationalPension; 
        const employerHealthInsurance = healthInsurance; 
        const employerEmploymentInsurance = Math.floor(taxableIncome * 0.0115); 
        const workersCompInsurance = Math.floor(taxableIncome * 0.01);
        setCompanyContributions({
            nationalPension: employerNationalPension, healthInsurance: employerHealthInsurance,
            employmentInsurance: employerEmploymentInsurance, workersComp: workersCompInsurance,
            total: employerNationalPension + employerHealthInsurance + employerEmploymentInsurance + workersCompInsurance
        });
        toast.success('4대 보험 항목이 자동 계산되었습니다.');
    };

    const handleSubmit = () => {
        if (!empId) {
            toast.warn('사원을 먼저 선택해주세요.');
            return;
        }
        const requestData = {
            empId, paymentYearMonth: yearMonth,
            allowances: allowances.map(item => ({ itemName: item.itemName, amount: Number(item.amount) || 0, isTaxable: item.isTaxable })),
            deductions: deductions.map(item => ({ itemName: item.itemName, amount: Number(item.amount) || 0, isTaxable: item.isTaxable }))
        };
        onCreate(requestData);
    };
    
    const renderItemList = ({ title, items, type }) => (
        <>
            <h5>{title}</h5>
            {items.map((item) => {
                const isAutomatic = item.isAutomatic;
                return (
                    <Row key={item.id} className="mb-2 align-items-center">
                        <Col md={5}><Form.Control type="text" value={item.itemName} readOnly={isAutomatic} onChange={(e) => !isAutomatic && handleItemChange(item.id, 'itemName', e.target.value, type)} /></Col>
                        <Col md={5}><InputGroup><Form.Control type="text" value={(Number(item.amount) || 0).toLocaleString()} readOnly={isAutomatic} onChange={(e) => !isAutomatic && handleItemChange(item.id, 'amount', e.target.value.replace(/,/g, ''), type)} /><InputGroup.Text>원</InputGroup.Text></InputGroup></Col>
                        <Col md={2}><Button variant="outline-danger" size="sm" onClick={() => handleDeleteItem(item.id, type)} disabled={isAutomatic}>삭제</Button></Col>
                    </Row>
                );
            })}
            <Button variant="outline-secondary" size="sm" onClick={() => handleAddItem(type)} className="mt-2">{title} 추가</Button>
            <hr />
        </>
    );

    return (
        <div>
            <Row className="mb-3">
                <Col>
                    <Form.Label>사원</Form.Label>
                    <Select
                        cacheOptions loadOptions={loadEmployeeOptions} onChange={handleEmployeeSelect}
                        placeholder="사원 이름으로 검색..." isClearable
                        value={empId ? { label: `${employeeName} (${empId})`, value: empId } : null}
                    />
                </Col>
                <Col>
                    <Form.Label>지급년월</Form.Label>
                    <Form.Control type="month" value={yearMonth} onChange={(e) => setYearMonth(e.target.value)} />
                </Col>
            </Row>
            <div className="d-flex justify-content-end mb-2">
                <Button variant="primary" onClick={handleCalculateInsurances}>4대 보험 자동 계산</Button>
            </div>
            <hr />
            {renderItemList({ title: '지급 항목', items: allowances, type: 'allowance' })}
            {renderItemList({ title: '공제 항목', items: deductions, type: 'deduction' })}
            <Card body className="text-end mb-3">
                <p className="mb-1">지급 총액: <span className="fw-bold">{totals.totalAllowance.toLocaleString()} 원</span></p>
                <p className="mb-1">공제 총액: <span className="fw-bold">{totals.totalDeduction.toLocaleString()} 원</span></p>
                <hr className="my-2"/>
                <h5 className="mb-3 fw-bold">실지급액: {totals.netPay.toLocaleString()} 원</h5>
                {companyContributions.total > 0 && (
                    <div className="text-muted" style={{fontSize: '0.9em'}}>
                        <hr className="my-2"/>
                        <p className="mb-1 fw-bold">(참고) 4대 보험 회사 부담 총액: {companyContributions.total.toLocaleString()} 원</p>
                        <ul className="list-unstyled mb-0" style={{fontSize: '0.9em'}}>
                            <li>- 국민연금: {companyContributions.nationalPension.toLocaleString()} 원</li>
                            <li>- 건강보험: {companyContributions.healthInsurance.toLocaleString()} 원</li>
                            <li>- 고용보험: {companyContributions.employmentInsurance.toLocaleString()} 원</li>
                            <li>- 산재보험: {companyContributions.workersComp.toLocaleString()} 원</li>
                        </ul>
                    </div>
                )}
            </Card>
            <div className="d-grid gap-2">
                <Button onClick={handleSubmit} disabled={isLoading || !empId} size="lg">
                    {isLoading ? '생성 중...' : '급여 명세서 생성'}
                </Button>
            </div>
        </div>
    );
};

export default SalaryForm;