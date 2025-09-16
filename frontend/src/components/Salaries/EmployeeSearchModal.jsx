import React, { useState } from 'react';
import { Modal, Button, Form, ListGroup, InputGroup } from 'react-bootstrap';
import axios from 'axios';

const EmployeeSearchModal = ({ show, onHide, onSelectEmployee }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState([]);
    const [error, setError] = useState('');

    const handleSearch = async () => {
        if (!searchTerm.trim()) {
            setResults([]);
            return;
        }
        try {
            setError('');
            const response = await axios.get(`http://localhost:8586/api/organization/employees/search?name=${searchTerm}`, {
                withCredentials: true,
            });
            setResults(response.data);
        } catch (err) {
            console.error("사원 검색 실패:", err);
            setError('사원 검색 중 오류가 발생했습니다.');
        }
    };

    const handleSelect = (employee) => {
        onSelectEmployee(employee);
        onHide();
    };

    const handleExited = () => {
        setSearchTerm('');
        setResults([]);
        setError('');
    };

    return (
        <Modal show={show} onHide={onHide} onExited={handleExited} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>사원 검색</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <InputGroup className="mb-3">
                    <Form.Control
                        placeholder="사원 이름으로 검색"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    <Button variant="primary" onClick={handleSearch}>검색</Button>
                </InputGroup>

                {error && <p className="text-danger">{error}</p>}
                
                <ListGroup>
                    {results.length > 0 ? (
                        results.map(emp => (
                            <ListGroup.Item 
                                key={emp.empId} 
                                action 
                                onClick={() => handleSelect(emp)}
                            >
                                {emp.empName} ({emp.empId}) - {emp.deptName || '부서 없음'} / {emp.empPosition}
                            </ListGroup.Item>
                        ))
                    ) : (
                        <ListGroup.Item>검색 결과가 없습니다.</ListGroup.Item>
                    )}
                </ListGroup>
            </Modal.Body>
        </Modal>
    );
};

export default EmployeeSearchModal;