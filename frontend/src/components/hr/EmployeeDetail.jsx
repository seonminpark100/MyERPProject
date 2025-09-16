import React, { useState, useEffect } from 'react';
import { Card, ListGroup, Button, Form, Modal } from 'react-bootstrap';
import axios from 'axios';

const EmployeeDetail = ({ employee, currentUser, onUpdate, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(null);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    useEffect(() => {
        setFormData(employee);
        setIsEditing(false);
    }, [employee]);

    const handleCloseDeleteModal = () => setShowDeleteModal(false);
    const handleShowDeleteModal = () => setShowDeleteModal(true);
    
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        const dataToUpdate = {
            ...employee,
            ...formData,
        };
        // onUpdate 함수가 유효한지 확인하고 호출
        if (onUpdate) {
            onUpdate(dataToUpdate);
        }
        setIsEditing(false);
    };

    const handleCancel = () => {
        setFormData(employee);
        setIsEditing(false);
    };
    
    const handleConfirmDelete = () => {
        if(onDelete && employee) {
            onDelete(employee.empId);
        }
        handleCloseDeleteModal();
    };
    
    const handlePasswordChange = async () => {
        if (!newPassword) {
            alert('새 비밀번호를 입력하세요.');
            return;
        }
        try {
            const API_URL = 'http://localhost:8586/api/organization/employees/password';
            await axios.post(API_URL, {
                empId: employee.empId,
                newPassword: newPassword
            }, { withCredentials: true }); 
            alert('비밀번호가 성공적으로 변경되었습니다.');
            setShowPasswordModal(false);
            setNewPassword('');
        } catch (err) {
            console.error('비밀번호 변경 실패:', err);
            alert('비밀번호 변경에 실패했습니다.');
        }
    };

    const cardHeaderStyle = {
        backgroundColor: '#C4D9FF', 
        color: '#000', 
        fontWeight: 'bold'
    };

    const isHrRole = currentUser?.empRole === 'ROLE_HR';
    const isSelf = currentUser?.empId === employee?.empId;
    const canEdit = isHrRole || isSelf;

    if (!formData || !employee) {
        return (
            <Card>
                <Card.Header as="h5" style={cardHeaderStyle}>사원 정보</Card.Header>
                <Card.Body>
                    <p className="text-muted">조직도에서 직원을 선택하여 정보를 확인하세요.</p>
                </Card.Body>
            </Card>
        );
    }

    return (
        <>
            <Card>
                <Card.Header as="h5" style={cardHeaderStyle}>{formData.empName} 님의 정보</Card.Header>
                <ListGroup variant="flush">
                    <ListGroup.Item><strong>아이디:</strong> {formData.empId}</ListGroup.Item>
                    {isEditing ? (
                        <>
                            <ListGroup.Item><Form.Group><Form.Label className="fw-bold">이름</Form.Label><Form.Control type="text" name="empName" value={formData.empName} onChange={handleChange} /></Form.Group></ListGroup.Item>
                            <ListGroup.Item>
                                <Form.Group>
                                    <Form.Label className="fw-bold">직책</Form.Label>
                                    <Form.Select 
                                        name="empPosition" 
                                        value={formData.empPosition} 
                                        onChange={handleChange}
                                        disabled={isSelf && !isHrRole}
                                    >
                                        <option value="">직책 선택</option>
                                        <option value="팀원">팀원</option>
                                        <option value="팀장">팀장</option>
                                    </Form.Select>
                                </Form.Group>
                            </ListGroup.Item>
                            <ListGroup.Item><strong>부서:</strong> {formData.deptName}</ListGroup.Item>
                            <ListGroup.Item><strong>역할:</strong> {formData.empRole}</ListGroup.Item>
                            <ListGroup.Item><strong>입사일:</strong> {formData.empJoindate}</ListGroup.Item>
                            <ListGroup.Item><Form.Group><Form.Label className="fw-bold">이메일</Form.Label><Form.Control type="email" name="empEmail" value={formData.empEmail} onChange={handleChange} /></Form.Group></ListGroup.Item>
                            <ListGroup.Item><Form.Group><Form.Label className="fw-bold">연락처</Form.Label><Form.Control type="text" name="empPhone" value={formData.empPhone || ''} onChange={handleChange} /></Form.Group></ListGroup.Item>
                            <ListGroup.Item><Form.Group><Form.Label className="fw-bold">주소</Form.Label><Form.Control type="text" name="empAddr" value={formData.empAddr || ''} onChange={handleChange} /></Form.Group></ListGroup.Item>
                        </>
                    ) : (
                        <>
                            <ListGroup.Item><strong>이름:</strong> {formData.empName}</ListGroup.Item>
                            <ListGroup.Item><strong>직책:</strong> {formData.empPosition}</ListGroup.Item>
                            <ListGroup.Item><strong>부서:</strong> {formData.deptName}</ListGroup.Item>
                            <ListGroup.Item><strong>역할:</strong> {formData.empRole}</ListGroup.Item>
                            <ListGroup.Item><strong>입사일:</strong> {formData.empJoindate}</ListGroup.Item>
                            <ListGroup.Item><strong>이메일:</strong> {formData.empEmail}</ListGroup.Item>
                            <ListGroup.Item><strong>연락처:</strong> {formData.empPhone}</ListGroup.Item>
                            <ListGroup.Item><strong>주소:</strong> {formData.empAddr || '주소 정보 없음'}</ListGroup.Item>
                        </>
                    )}
                </ListGroup>
                <Card.Body>
                    {canEdit && (
                        isEditing ? (
                            <div>
                                <Button variant="primary" onClick={handleSave}>저장</Button>
                                <Button variant="secondary" className="ms-2" onClick={handleCancel}>취소</Button>
                            </div>
                        ) : (
                            <div>
                                <Button variant="primary" onClick={() => setIsEditing(true)}>프로필 변경</Button>
                                <Button variant="secondary" className="ms-2" onClick={() => setShowPasswordModal(true)}>비밀번호 변경</Button>
                                <Button variant="danger" className="ms-2" onClick={handleShowDeleteModal}>삭제</Button>
                            </div>
                        )
                    )}
                </Card.Body>
            </Card>

            <Modal show={showPasswordModal} onHide={() => setShowPasswordModal(false)}>
                <Modal.Header closeButton style={cardHeaderStyle}>
                    <Modal.Title>{formData.empName} 님의 비밀번호 변경</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group>
                        <Form.Label>새 비밀번호</Form.Label>
                        <Form.Control
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="새 비밀번호를 입력하세요"
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowPasswordModal(false)}>닫기</Button>
                    <Button variant="primary" onClick={handlePasswordChange}>변경사항 저장</Button>
                </Modal.Footer>
            </Modal>

            <Modal show={showDeleteModal} onHide={handleCloseDeleteModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title>사원 정보 삭제 확인</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <strong>{formData.empName}</strong>({formData.empId}) 님의 정보를 정말로 삭제하시겠습니까?<br/>
                    이 작업은 되돌릴 수 없습니다.
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseDeleteModal}>
                        취소
                    </Button>
                    <Button variant="danger" onClick={handleConfirmDelete}>
                        삭제 실행
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default EmployeeDetail;