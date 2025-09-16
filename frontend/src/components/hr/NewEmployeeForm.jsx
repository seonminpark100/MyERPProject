import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, InputGroup } from 'react-bootstrap';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const NewEmployeeForm = () => {
    const [departments, setDepartments] = useState([]);
    const [formData, setFormData] = useState({
        empId: '',
        empName: '',
        empJoindate: '',
        empPw: 'welcome1234',
        empEmail: '',
        empPhone: '',
        deptCode: '',
        empPosition: '',
        empRole: '',
        empAddr: '',
    });
    const navigate = useNavigate();
    

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const response = await axios.get('http://localhost:8586/api/organization/departments', {
                    withCredentials: true,
                });
                if (Array.isArray(response.data)) {
                    setDepartments(response.data);
                } else {
                    console.error("서버에서 배열 형태의 부서 데이터가 오지 않았습니다.");
                    setDepartments([]);
                }
            } catch (error) {
                console.error("부서 정보를 가져오는 데 실패했습니다:", error);
            }
        };
        fetchDepartments();
    }, []);
    
    const handleChange = (e) => {
        const { name, value } = e.target;
        
        if (name === 'empId') {
            const email = value ? `${value.trim()}@microsonic.com` : '';
            setFormData(prev => ({
                ...prev,
                empId: value,
                empEmail: email
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleDepartmentChange = (e) => {
        const deptCode = e.target.value;
        let role = 'ROLE_USER';
    
        switch (deptCode) {
            case 'HR':
                role = 'ROLE_HR';
                break;
            case 'GENERAL_AFFAIRS':
                role = 'ROLE_GENERAL_AFFAIRS';
                break;
            case 'SALES':
            case 'DOMESTIC_SALES':
            case 'OVERSEAS_SALES':
                role = 'ROLE_SALES';
                break;
            case 'RND':
                role = 'ROLE_RND';
                break;
            case 'TECHNOLOGY_RESEARCH':
                role = 'ROLE_TECHNOLOGY_RESEARCH';
                break;
            case 'MANAGEMENT_SUPPORT':
                role = 'ROLE_MANAGEMENT'; 
                break;
            case 'FINANCE': 
                role = 'ROLE_FINANCE';
                break;
            default:
                role = 'ROLE_USER';
                break;
        }
    
        setFormData(prev => ({
            ...prev,
            deptCode: deptCode,
            empRole: role
        }));
    };
    
    const handleAddressSearch = () => {
        if (window.daum && window.daum.Postcode) {
            new window.daum.Postcode({
                oncomplete: function(data) {
                    let fullAddress = data.address;
                    let extraAddress = '';
                    if (data.addressType === 'R') {
                        if (data.bname !== '') extraAddress += data.bname;
                        if (data.buildingName !== '') extraAddress += (extraAddress !== '' ? `, ${data.buildingName}` : data.buildingName);
                        fullAddress += (extraAddress !== '' ? ` (${extraAddress})` : '');
                    }
                    setFormData(prev => ({ ...prev, empAddr: `${fullAddress} ` }));
                }
            }).open();
        } else {
            alert("주소 검색 API를 불러오지 못했습니다. 페이지를 새로고침 해주세요.");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8586/api/organization/employees', formData, {
                withCredentials: true,
            });
            alert(`신규 사원이 성공적으로 등록되었습니다.\n초기 비밀번호는 'welcome1234' 입니다.`);
            navigate('/hr/management');
        } catch (error) {
            console.error('사원 등록에 실패했습니다:', error);
            const errorMsg = error.response?.data?.message || '입력 정보를 확인해주세요.';
            alert(`사원 등록에 실패했습니다: ${errorMsg}`);
        }
    };
    

    return (
        <Container fluid>
            <h4>신규 사원 등록</h4>
            <hr />
            <Row className="justify-content-center">
                <Col md={8}>
                    <Card>
                        <Card.Header as="h5">사원 정보 입력</Card.Header>
                        <Card.Body>
                            <Form onSubmit={handleSubmit}>
                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>사원 ID</Form.Label>
                                            <Form.Control type="text" name="empId" value={formData.empId} onChange={handleChange} required />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>이름</Form.Label>
                                            <Form.Control type="text" name="empName" value={formData.empName} onChange={handleChange} required />
                                        </Form.Group>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>입사일</Form.Label>
                                            <Form.Control type="date" name="empJoindate" value={formData.empJoindate} onChange={handleChange} required />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>이메일</Form.Label>
                                            <Form.Control type="email" name="empEmail" value={formData.empEmail} readOnly required />
                                        </Form.Group>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>연락처</Form.Label>
                                            <Form.Control type="text" name="empPhone" value={formData.empPhone} onChange={handleChange} />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>부서</Form.Label>
                                            <Form.Select name="deptCode" value={formData.deptCode} onChange={handleDepartmentChange} required>
                                                <option value="">부서를 선택하세요</option>
                                                {departments.map((dept) => (
                                                    <option key={dept.deptCode} value={dept.deptCode}>
                                                        {dept.deptName}
                                                    </option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>직책</Form.Label>
                                            <Form.Select name="empPosition" value={formData.empPosition} onChange={handleChange} required>
                                                <option value="">직책을 선택하세요</option>
                                                <option value="팀원">팀원</option>
                                                <option value="팀장">팀장</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>권한</Form.Label>
                                            <Form.Control type="text" name="empRole" value={formData.empRole} readOnly />
                                        </Form.Group>
                                    </Col>
                                </Row>
                                <Form.Group className="mb-3">
                                    <Form.Label>주소</Form.Label>
                                    <InputGroup>
                                        <Form.Control type="text" name="empAddr" placeholder="주소 검색 버튼을 클릭하세요" value={formData.empAddr} onChange={handleChange} />
                                        <Button variant="outline-primary" onClick={handleAddressSearch}>주소 검색</Button>
                                    </InputGroup>
                                </Form.Group>
                                <div className="d-grid gap-2">
                                    <Button 
                                        type="submit" 
                                        variant="primary"
                                    >
                                        사원 등록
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

export default NewEmployeeForm;