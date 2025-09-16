import React, { useState, useEffect, useMemo } from 'react';
import { Container, Card, Form, Button, Row, Col, Table, InputGroup, Modal, ListGroup, Badge, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';
import _ from 'lodash';

const TransactionCreatePage = () => {
    // 전표 기본 정보, 항목, 계정과목 state
    const [slipDetails, setSlipDetails] = useState({ transactionDate: new Date().toISOString().slice(0, 10), description: '' });
    
    // ✅ 1. 기본 항목 갯수를 3개로 수정
    const [items, setItems] = useState([
        { accountName: '', description: '', debit: 0, credit: 0 },
        { accountName: '', description: '', debit: 0, credit: 0 },
        { accountName: '', description: '', debit: 0, credit: 0 }
    ]);

    const [accounts, setAccounts] = useState([]);
    const [showAccountModal, setShowAccountModal] = useState(false);
    const [selectedItemIndex, setSelectedItemIndex] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    // 결재선 관련 state
    const [allApprovers, setAllApprovers] = useState([]);
    const [showApproverModal, setShowApproverModal] = useState(false);
    const [approverSearchTerm, setApproverSearchTerm] = useState('');
    
    // 결재자, 합의자, 참조자, 부서장 state
    const [selectedApprovers, setSelectedApprovers] = useState([]);
    const [selectedAgreers, setSelectedAgreers] = useState([]);
    const [selectedReferrers, setSelectedReferrers] = useState([]);
    const [departmentManager, setDepartmentManager] = useState(null);

    // 참조 문서 모달 관련 state
    const [showReferenceModal, setShowReferenceModal] = useState(false);
    const [referenceQuery, setReferenceQuery] = useState('');
    const [referenceResults, setReferenceResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [accountResponse, approverResponse, meResponse] = await Promise.all([
                    axios.get('/api/accounts', { withCredentials: true }),
                    axios.get('/api/organization/employees/safe', { withCredentials: true }),
                    axios.get('/api/organization/employees/me', { withCredentials: true })
                ]);

                setAccounts(accountResponse.data.accountNames || accountResponse.data || []);

                if (Array.isArray(approverResponse.data)) {
                    const currentUserEmpId = meResponse.data.empId;
                    
                    // ✅ 2. 자기 자신을 결재선 후보에서 제외
                    const filteredApprovers = approverResponse.data.filter(emp => emp.empId !== currentUserEmpId);
                    setAllApprovers(filteredApprovers);
                    
                    const myDeptCode = meResponse.data.department?.deptCode;
                    if (myDeptCode) {
                        const manager = filteredApprovers.find(emp => emp.department?.deptCode === myDeptCode && emp.empPosition === '팀장');
                        if (manager) setDepartmentManager(manager);
                    }
                }
            } catch (error) {
                console.error("초기 데이터 로딩 실패:", error);
                toast.error('초기 데이터를 불러오는 데 실패했습니다.');
            }
        };
        fetchInitialData();
    }, []);

    const debouncedSearch = useMemo(() => _.debounce(async (query) => {
        if (query.length < 2) {
            setReferenceResults([]);
            setIsSearching(false);
            return;
        }
        setIsSearching(true);
        try {
            const response = await axios.get(`/api/accounting/transactions/pending-search?query=${query}`, { withCredentials: true });
            setReferenceResults(response.data);
        } catch (error) {
            console.error("참조 문서 검색 실패:", error);
            toast.error("참조 문서를 검색하는 중 오류가 발생했습니다.");
        } finally {
            setIsSearching(false);
        }
    }, 500), []);

    useEffect(() => {
        if (showReferenceModal && referenceQuery.length >= 2) {
            debouncedSearch(referenceQuery);
        } else if (referenceQuery.length < 2) {
            setReferenceResults([]);
        }
        return () => debouncedSearch.cancel();
    }, [referenceQuery, showReferenceModal, debouncedSearch]);
    
    const handleReferenceSelect = (description) => {
        setSlipDetails(prev => ({ ...prev, description: description }));
        setShowReferenceModal(false);
        setReferenceQuery('');
        setReferenceResults([]);
    };

    const handleSlipChange = (e) => { const { name, value } = e.target; setSlipDetails(prev => ({ ...prev, [name]: value })); };
    const handleItemChange = (index, e) => {
        const { name, value } = e.target;
        const newItems = [...items];
        if (name === 'debit' || name === 'credit') {
            const numericValue = parseInt(value.replace(/,/g, ''), 10) || 0;
            newItems[index][name] = numericValue;
            if (name === 'debit' && numericValue > 0) newItems[index]['credit'] = 0;
            if (name === 'credit' && numericValue > 0) newItems[index]['debit'] = 0;
        } else {
            newItems[index][name] = value;
        }
        setItems(newItems);
    };
    const addItem = () => { setItems([...items, { accountName: '', description: '', debit: 0, credit: 0 }]); };
    const removeItem = (index) => { if (items.length > 2) { setItems(items.filter((_, i) => i !== index)); } else { toast.warn('최소 두 개 이상의 항목이 필요합니다.'); }};
    const openAccountModal = (index) => { setSelectedItemIndex(index); setShowAccountModal(true); };
    const closeAccountModal = () => { setShowAccountModal(false); setSearchTerm(''); setSelectedItemIndex(null); };
    const selectAccount = (accountName) => { const newItems = [...items]; newItems[selectedItemIndex].accountName = accountName; setItems(newItems); closeAccountModal(); };
    const totalDebit = items.reduce((sum, item) => sum + (item.debit || 0), 0);
    const totalCredit = items.reduce((sum, item) => sum + (item.credit || 0), 0);
    const isBalanced = totalDebit === totalCredit && totalDebit > 0;

    const addToList = (approver, listType) => {
        const isAlreadySelected = selectedApprovers.some(a => a.empId === approver.empId) || selectedAgreers.some(a => a.empId === approver.empId) || selectedReferrers.some(r => r.empId === approver.empId) || (departmentManager && departmentManager.empId === approver.empId);
        if (isAlreadySelected) {
            toast.warn('이미 결재선에 포함된 직원입니다.');
            return;
        }
        if (listType === 'approver') setSelectedApprovers([...selectedApprovers, approver]);
        else if (listType === 'agreer') setSelectedAgreers([...selectedAgreers, approver]);
        else if (listType === 'referrer') setSelectedReferrers([...selectedReferrers, approver]);
    };

    const removeFromList = (empId, listType) => {
        if (listType === 'approver') setSelectedApprovers(selectedApprovers.filter(a => a.empId !== empId));
        else if (listType === 'agreer') setSelectedAgreers(selectedAgreers.filter(a => a.empId !== empId));
        else if (listType === 'referrer') setSelectedReferrers(selectedReferrers.filter(r => r.empId !== empId));
    };

    const moveApprover = (index, direction) => {
        if ((direction === -1 && index === 0) || (direction === 1 && index === selectedApprovers.length - 1)) return;
        const newList = [...selectedApprovers];
        const item = newList.splice(index, 1)[0];
        newList.splice(index + direction, 0, item);
        setSelectedApprovers(newList);
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isBalanced) { toast.error('차변과 대변의 합계가 일치하지 않거나 0입니다.'); return; }
        if (items.some(item => !item.accountName.trim())) { toast.error('모든 항목의 계정과목을 입력해주세요.'); return; }
        if (!departmentManager && selectedApprovers.length === 0 && selectedAgreers.length === 0) {
            toast.error('결재자 또는 합의자를 1명 이상 지정해야 합니다.');
            return;
        }

        const payload = {
            ...slipDetails,
            items: items.filter(item => item.debit > 0 || item.credit > 0),
            approvers: selectedApprovers.map(a => a.empId),
            agreers: selectedAgreers.map(a => a.empId),
            referrers: selectedReferrers.map(r => r.empId)
        };

        try {
            await axios.post('/api/accounting/transactions', payload, { withCredentials: true });
            toast.success('전표가 결재를 위해 상신되었습니다.');
            // ✅ 수정된 부분: 결재자에게 알림이 갔다는 내용 추가
            const approverNames = [...(departmentManager ? [departmentManager.empName] : []), ...selectedApprovers.map(a => a.empName)].join(', ');
            if (approverNames) {
                toast.info(`결재자 (${approverNames})에게 알림이 전송되었습니다.`);
            }

            setSlipDetails({ transactionDate: new Date().toISOString().slice(0, 10), description: '' });
            // ✅ 3. 폼 초기화 시에도 3개의 항목으로 설정
            setItems([
                { accountName: '', description: '', debit: 0, credit: 0 },
                { accountName: '', description: '', debit: 0, credit: 0 },
                { accountName: '', description: '', debit: 0, credit: 0 }
            ]);
            setSelectedApprovers([]);
            setSelectedAgreers([]);
            setSelectedReferrers([]);
        } catch (error) {
            console.error("전표 상신 실패:", error);
            toast.error(error.response?.data?.message || '전표 상신에 실패했습니다.');
        }
    };
    
    const getCombinedApproversForDisplay = () => {
        let line = [];
        let order = 1;

        // 부서장(팀장)을 가장 먼저 추가 (자동 지정)
        if (departmentManager) {
            line.push(`${order++}. ${departmentManager.empName} (부서장)`);
        }

        // ✅ 수정된 부분: 합의자를 먼저 나열
        if (selectedAgreers.length > 0) {
            line.push(`[합의: ${selectedAgreers.map(a => a.empName).join(', ')}]`);
        }

        // 그 다음 결재자들을 순서대로 추가
        line = line.concat(selectedApprovers.map(a => `${order++}. ${a.empName} (결재)`));
        
        // 참조자는 마지막에 나열
        if (selectedReferrers.length > 0) {
            line.push(`[참조: ${selectedReferrers.map(r => r.empName).join(', ')}]`);
        }
        
        return line.join('\n');
    };

    const availableApprovers = allApprovers.filter(approver => 
        (approver.empName.toLowerCase().includes(approverSearchTerm.toLowerCase()) ||
        (approver.department && approver.department.deptName.toLowerCase().includes(approverSearchTerm.toLowerCase())))
    );

    return (
        <Container fluid>
            <div className="d-flex justify-content-between align-items-center">
                <h4>전표 생성</h4>
                <Button variant="outline-info" onClick={() => setShowReferenceModal(true)}>
                    결재중인 문서 참조
                </Button>
            </div>
            <hr />
            <Form onSubmit={handleSubmit}>
                <Row>
                    <Col md={6}>
                        <Card className="mb-4">
                            <Card.Header as="h5">전표 정보</Card.Header>
                            <Card.Body>
                                <Form.Group as={Row} className="mb-3">
                                    <Form.Label column sm={3}>거래일자</Form.Label>
                                    <Col sm={9}><Form.Control type="date" name="transactionDate" value={slipDetails.transactionDate} onChange={handleSlipChange} required /></Col>
                                </Form.Group>
                                <Form.Group as={Row}>
                                    <Form.Label column sm={3}>적요</Form.Label>
                                    <Col sm={9}>
                                        <InputGroup>
                                            <Form.Control type="text" name="description" placeholder="전체 거래 설명" value={slipDetails.description} onChange={handleSlipChange} required />
                                            <Button variant="outline-secondary" onClick={() => setShowReferenceModal(true)}>참조</Button>
                                        </InputGroup>
                                    </Col>
                                </Form.Group>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6}>
                        <Card className="mb-4">
                            <Card.Header as="h5">결재선 정보</Card.Header>
                            <Card.Body>
                                <InputGroup>
                                    <Form.Control 
                                        as="textarea"
                                        rows={(departmentManager ? 1 : 0) + selectedApprovers.length + (selectedAgreers.length > 0 ? 1 : 0) + (selectedReferrers.length > 0 ? 1 : 0) || 1}
                                        readOnly 
                                        value={getCombinedApproversForDisplay() || '결재자를 지정하세요.'}
                                        onClick={() => setShowApproverModal(true)}
                                        style={{cursor: 'pointer', resize: 'none'}}
                                    />
                                    <Button variant="secondary" onClick={() => setShowApproverModal(true)}>결재선 지정</Button>
                                </InputGroup>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
                
                <Card>
                    <Card.Header as="h5">거래 내역</Card.Header>
                    <Card.Body>
                        <Table responsive bordered hover>
                            <thead className="table-light">
                                <tr>
                                    <th style={{ width: '20%' }}>계정과목</th>
                                    <th>상세 적요</th>
                                    <th style={{ width: '18%' }}>차변 (원)</th>
                                    <th style={{ width: '18%' }}>대변 (원)</th>
                                    <th style={{ width: '5%' }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, index) => (
                                    <tr key={index}>
                                        <td>
                                            <InputGroup>
                                                <Form.Control 
                                                    type="text"
                                                    value={item.accountName}
                                                    placeholder="계정과목 선택"
                                                    readOnly
                                                    onClick={() => openAccountModal(index)}
                                                    required
                                                />
                                                <Button variant="outline-secondary" onClick={() => openAccountModal(index)}>...</Button>
                                            </InputGroup>
                                        </td>
                                        <td><Form.Control type="text" name="description" value={item.description} onChange={e => handleItemChange(index, e)} placeholder="상세 내역 입력" /></td>
                                        <td><Form.Control type="text" name="debit" value={item.debit.toLocaleString()} onChange={e => handleItemChange(index, e)} className="text-end" disabled={item.credit > 0} /></td>
                                        <td><Form.Control type="text" name="credit" value={item.credit.toLocaleString()} onChange={e => handleItemChange(index, e)} className="text-end" disabled={item.debit > 0} /></td>
                                        <td className="text-center"><Button variant="outline-danger" size="sm" onClick={() => removeItem(index)}>–</Button></td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colSpan="2" className="text-end">
                                        <Button variant="secondary" size="sm" onClick={addItem}>항목 추가 (+)</Button>
                                    </td>
                                    <td className={`text-end fw-bold ${!isBalanced ? 'text-danger' : ''}`}>{totalDebit.toLocaleString()} 원</td>
                                    <td className={`text-end fw-bold ${!isBalanced ? 'text-danger' : ''}`}>{totalCredit.toLocaleString()} 원</td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </Table>
                    </Card.Body>
                </Card>

                <div className="d-grid gap-2 mt-4">
                    <Button type="submit" variant="primary" size="lg" disabled={!isBalanced}>결재 상신</Button>
                </div>
            </Form>

            <Modal show={showAccountModal} onHide={closeAccountModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title>계정과목 선택</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Control 
                        type="text" 
                        placeholder="계정과목 검색..." 
                        className="mb-3"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                        <ListGroup>
                            {accounts.filter(acc => acc.toLowerCase().includes(searchTerm.toLowerCase())).map((account, index) => (
                                <ListGroup.Item action key={index} onClick={() => selectAccount(account)}>
                                    {account}
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    </div>
                </Modal.Body>
            </Modal>

            <Modal show={showApproverModal} onHide={() => setShowApproverModal(false)} size="xl" centered>
                <Modal.Header closeButton>
                    <Modal.Title>결재선 지정</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Row>
                        <Col md={5}>
                            <h6>선택 가능 직원</h6>
                            <Form.Control type="text" placeholder="이름, 부서로 검색..." className="mb-3" value={approverSearchTerm} onChange={(e) => setApproverSearchTerm(e.target.value)} />
                            <ListGroup style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                {availableApprovers.map(approver => (
                                    <ListGroup.Item key={approver.empId} className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <div className="fw-bold">{approver.empName} <small>({approver.empId})</small></div>
                                            <small className="text-muted">{approver.department?.deptName} / {approver.empPosition}</small>
                                        </div>
                                        <div>
                                            <Button size="sm" variant="outline-primary" className="me-2" onClick={() => addToList(approver, 'approver')}>결재</Button>
                                            <Button size="sm" variant="outline-secondary" className="me-2" onClick={() => addToList(approver, 'agreer')}>합의</Button>
                                            <Button size="sm" variant="outline-info" onClick={() => addToList(approver, 'referrer')}>참조</Button>
                                        </div>
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        </Col>
                        <Col md={7}>
                            <h6>결재선</h6>
                            <Card>
                                <Card.Header>결재 (순서대로 진행)</Card.Header>
                                <ListGroup variant="flush" style={{ minHeight: '100px' }}>
                                    {departmentManager && (
                                        <ListGroup.Item className="d-flex justify-content-between align-items-center bg-light">
                                            <div><Badge pill bg="secondary" className="me-2">1</Badge>{departmentManager.empName} (부서장)</div>
                                            <small className="text-muted">자동 지정</small>
                                        </ListGroup.Item>
                                    )}
                                    {selectedApprovers.map((approver, index) => (
                                        <ListGroup.Item key={approver.empId} className="d-flex justify-content-between align-items-center">
                                            <div>
                                                <Badge pill bg="primary" className="me-2">{index + (departmentManager ? 2 : 1)}</Badge>
                                                {approver.empName} ({approver.empPosition})
                                            </div>
                                            <div>
                                                <Button variant="light" size="sm" onClick={() => moveApprover(index, -1)} disabled={index === 0}>▲</Button>
                                                <Button variant="light" size="sm" className="mx-1" onClick={() => moveApprover(index, 1)} disabled={index === selectedApprovers.length - 1}>▼</Button>
                                                <Button variant="outline-danger" size="sm" onClick={() => removeFromList(approver.empId, 'approver')}>X</Button>
                                            </div>
                                        </ListGroup.Item>
                                    ))}
                                    {selectedApprovers.length === 0 && !departmentManager && <div className="d-flex align-items-center justify-content-center h-100 text-muted p-5">결재자가 없습니다.</div>}
                                </ListGroup>
                            </Card>
                            <Card className="mt-2">
                                <Card.Header>합의 (순서 무관)</Card.Header>
                                <ListGroup variant="flush" style={{ minHeight: '100px' }}>
                                    {selectedAgreers.map((agreer) => (
                                        <ListGroup.Item key={agreer.empId} className="d-flex justify-content-between align-items-center">
                                            {agreer.empName} ({agreer.empPosition})
                                            <Button variant="outline-danger" size="sm" onClick={() => removeFromList(agreer.empId, 'agreer')}>X</Button>
                                        </ListGroup.Item>
                                    ))}
                                    {selectedAgreers.length === 0 && <div className="d-flex align-items-center justify-content-center text-muted p-4">합의자가 없습니다.</div>}
                                </ListGroup>
                            </Card>
                            <Card className="mt-2">
                                <Card.Header>참조 (조회만 가능)</Card.Header>
                                <ListGroup variant="flush" style={{ minHeight: '100px' }}>
                                    {selectedReferrers.map((referrer) => (
                                        <ListGroup.Item key={referrer.empId} className="d-flex justify-content-between align-items-center">
                                            {referrer.empName} ({referrer.empPosition})
                                            <Button variant="outline-danger" size="sm" onClick={() => removeFromList(referrer.empId, 'referrer')}>X</Button>
                                        </ListGroup.Item>
                                    ))}
                                    {selectedReferrers.length === 0 && <div className="d-flex align-items-center justify-content-center text-muted p-4">참조자가 없습니다.</div>}
                                </ListGroup>
                            </Card>
                        </Col>
                    </Row>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="primary" onClick={() => setShowApproverModal(false)}>적용</Button>
                </Modal.Footer>
            </Modal>

            <Modal show={showReferenceModal} onHide={() => {setShowReferenceModal(false); setReferenceQuery(''); setReferenceResults([]);}} centered>
                <Modal.Header closeButton>
                    <Modal.Title>결재 진행중인 문서 참조</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Control 
                        type="text" 
                        placeholder="적요 내용으로 2글자 이상 검색..." 
                        className="mb-3"
                        value={referenceQuery}
                        onChange={(e) => setReferenceQuery(e.target.value)}
                    />
                    <div style={{ minHeight: '300px' }}>
                        {isSearching && <div className="text-center"><Spinner animation="border" size="sm" /></div>}
                        {!isSearching && (
                            <ListGroup>
                                {referenceResults.length > 0 ? (
                                    referenceResults.map(slip => (
                                        <ListGroup.Item action key={slip.slipId} onClick={() => handleReferenceSelect(slip.description)}>
                                            <strong>{slip.description}</strong>
                                            <div className="text-muted small">{slip.transactionDate} / 작성자: {slip.authorName}</div>
                                        </ListGroup.Item>
                                    ))
                                ) : (
                                    referenceQuery.length >= 2 && <div className="text-center text-muted mt-3">검색 결과가 없습니다.</div>
                                )}
                            </ListGroup>
                        )}
                    </div>
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default TransactionCreatePage;
