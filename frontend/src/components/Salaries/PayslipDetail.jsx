import React from 'react';
import { Button, Card, Table } from 'react-bootstrap'; 

const PayslipDetail = ({ payslip, onSendEmail }) => {
    if (!payslip) {
        return null;
    }

    return (
        <Card className="mt-3">
            <Card.Header as="h5">급여 명세서 (코드: {payslip.salaryCode})</Card.Header>
            <Card.Body>
                <p><strong>사원 ID:</strong> {payslip.empId}</p>
                <p><strong>지급년월:</strong> {payslip.paymentYearMonth}</p>
                <hr />
                <h6>지급 항목</h6>
                <ul>
                    {payslip.items.filter(item => item.itemType === '지급').map(item => (
                        <li key={item.itemName}>{item.itemName}: {item.amount.toLocaleString()}원</li>
                    ))}
                </ul>
                <p className="text-end"><strong>총 지급액: {payslip.salaryTotalAmount.toLocaleString()}원</strong></p>
                <hr />
                <h6>공제 항목</h6>
                <ul>
                     {payslip.items.filter(item => item.itemType === '공제').map(item => (
                        <li key={item.itemName}>{item.itemName}: {item.amount.toLocaleString()}원</li>
                    ))}
                </ul>
                <p className="text-end"><strong>총 공제액: {payslip.totalDeduction.toLocaleString()}원</strong></p>
                <hr />
                <h4 className="text-end fw-bold">실지급액: {payslip.netPay.toLocaleString()}원</h4>

                {payslip.calculationBases && payslip.calculationBases.length > 0 && (
                    <>
                        <hr />
                        <h6>계산 방법</h6>
                        <Table striped bordered hover size="sm">
                            <thead>
                                <tr>
                                    <th>구분</th>
                                    <th>산출 방법</th>
                                    <th className="text-end">지급액(원)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payslip.calculationBases.map(basis => (
                                    <tr key={basis.itemName}>
                                        <td>{basis.itemName}</td>
                                        <td>{basis.calculationFormula}</td>
                                        <td className="text-end">{basis.calculatedAmount.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </>
                )}
                
                <div className="d-grid gap-2 mt-4">
                    <Button variant="success" onClick={() => onSendEmail(payslip.salaryCode)}>
                        이메일 발송
                    </Button>
                </div>
            </Card.Body>
        </Card>
    );
};

export default PayslipDetail;