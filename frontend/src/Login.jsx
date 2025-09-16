import React, { useState } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import axios from 'axios';
import microSonicLogo from './assets/micro_sonic_logo.png';
import './Login.css';

const Login = ({ onLoginSuccess }) => {
    const [empId, setEmpId] = useState('');
    const [empPw, setEmpPw] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');


        const params = new URLSearchParams();
        params.append('emp_id', empId);
        params.append('emp_pw', empPw);

        try {

            const response = await axios.post(
                'http://localhost:8586/myLoginAction.do',
                params,
                {
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                }
            );
            if (response.status === 200) {
                console.log('Login successful');
                onLoginSuccess(); 
            }
        } catch (err) {
            console.error("Login failed:", err);
            setError("아이디 또는 비밀번호가 올바르지 않습니다.");
        }
    };

    return (
        <div className="login-container">
            <Card className="p-4 login-card border-0">
                <Card.Body>
                    <div className="text-center">
                        <img src={microSonicLogo} alt="Micro Sonic ERP Logo" className="mb-4 login-logo" />
                    </div>
                    {error && <Alert variant="danger">{error}</Alert>}
                    <Form onSubmit={handleLogin}>
                        <div className="form-group mb-3">
                            <Form.Label>사원 ID</Form.Label>
                            <Form.Control
                                type="text"
                                className="login-form-input"
                                value={empId}
                                onChange={(e) => setEmpId(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group mb-4">
                            <Form.Label>비밀번호</Form.Label>
                            <Form.Control
                                type="password"
                                className="login-form-input"
                                value={empPw}
                                onChange={(e) => setEmpPw(e.target.value)}
                                required
                            />
                        </div>
                        <Button type="submit" className="btn btn-custom-primary">
                            로그인
                        </Button>
                    </Form>
                </Card.Body>
            </Card>
        </div>
    );
};

export default Login;
