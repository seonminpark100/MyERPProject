import React, { useState, useEffect } from 'react';
import { Card, Button, Row, Col, Container, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas'; 
import jsPDF from 'jspdf'; 

import microSonicLogo from '../../assets/micro_sonic_logo.png'; 
import stampImage from '../../assets/microsonicmark.png'; 

// 날짜를 'YYYY년 MM월 DD일' 형식으로 변환하는 함수
const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}년 ${month}월 ${day}일`;
};

// 재직 기간을 계산하고 형식에 맞게 문자열로 반환하는 함수
const calculatePeriod = (joinDateString) => {
    if (!joinDateString) return '입사일 정보 없음';

    const startDate = new Date(joinDateString);
    const endDate = new Date(); 

    const start = formatDate(startDate);
    const end = formatDate(endDate);

    let years = endDate.getFullYear() - startDate.getFullYear();
    let months = endDate.getMonth() - startDate.getMonth();
    
    if (months < 0) {
        years--;
        months += 12;
    }

    return `${start} ~ ${end}<br />(총 ${years}년 ${months}개월)`;
};

const CertificatePage = () => {
    const [userInfo, setUserInfo] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserInfo = async () => {
            try {
                const response = await axios.get('http://localhost:8586/api/organization/employees/me', { withCredentials: true });
                const employeeData = response.data;
                
                if (employeeData) {
                    setUserInfo({
                        name: employeeData.empName,
                        position: employeeData.empPosition,
                        departmentName: employeeData.deptName || '정보 없음',
                        joinDate: employeeData.empJoindate,
                        address: employeeData.empAddr,
                    });
                } else {
                    console.error("API 응답에 직원 정보가 없습니다.", employeeData);
                }
            } catch (error) {
                console.error("로그인된 사용자 정보를 가져오는 데 실패했습니다:", error);
                setError("직원 정보를 불러오는 데 실패했습니다.");
                if (error.response && error.response.status === 401) {
                    alert("세션이 만료되었습니다. 다시 로그인해주세요.");
                    navigate('/login');
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserInfo();
    }, [navigate]);

    const handleMailSend = async () => {
        try {
            const certificateForm = document.getElementById('certificate-form');
            if (!certificateForm) {
                alert('재직증명서 양식을 찾을 수 없습니다.');
                return;
            }

            const canvas = await html2canvas(certificateForm, {
                scale: 2,
                logging: true,
                useCORS: true,
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgWidth = 210;
            const pageHeight = 297;
            const imgHeight = canvas.height * imgWidth / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            const pdfBlob = pdf.output('blob');
            const formData = new FormData();
            formData.append('file', pdfBlob, '재직증명서.pdf');

            const response = await axios.post(
                'http://localhost:8586/api/organization/send-certificate-email',
                formData,
                { 
                    headers: { 'Content-Type': 'multipart/form-data' },
                    withCredentials: true
                }
            );

            alert(response.data);
        } catch (error) {
            console.error("PDF 생성 또는 메일 전송 실패:", error);
            const errorMessage = error.response && error.response.data
                ? error.response.data
                : "PDF 생성 또는 메일 전송에 실패했습니다. 서버를 확인해주세요.";
            alert(errorMessage);
        }
    };

    const handlePdfPrint = () => {
        window.print();
    };


    if (isLoading) {
        return <Spinner animation="border" role="status" className="d-block mx-auto" />;
    }

    if (error) {
        return <p className="text-danger text-center mt-3">{error}</p>;
    }

    if (!userInfo) { 
        return <p className="text-center mt-3">직원 정보를 불러오는 중입니다.</p>;
    }
    
    return (
        <Container fluid>
            <h4>재직 증명서 발급</h4>
            <hr />
            <Row>
                <Col lg={8} md={7}>
                    <Card id="certificate-form">
                        <Card.Header className="text-center">
                            <h5 style={{ fontSize: '1.5rem', margin: '10px 0' }}>재 직 증 명 서</h5>
                        </Card.Header>
                        <Card.Body style={{ minHeight: '750px', position: 'relative', padding: '40px' }}>
                            <div 
                                style={{ 
                                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 0,
                                }}
                            >
                                <img 
                                    src={microSonicLogo} 
                                    alt="회사 로고 워터마크" 
                                    style={{ width: '100%', height: 'auto', opacity: 0.3 }} 
                                />
                            </div>

                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <div className="text-center" style={{ marginTop: '50px', fontSize: '1.2rem', lineHeight: '1.8', fontWeight: 'bold' }}>
                                    <p>
                                        아래 사람은 본 회사의 직원으로서<br /> 현재 재직 중임을 증명합니다.
                                    </p>
                                </div>
                                <div className="mt-5 text-start mx-auto" style={{ maxWidth: '500px', fontSize: '1.1rem', fontWeight: 'bold' }}>
                                    <p style={{ marginBottom: '15px' }}><b>성&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;명 :</b> {userInfo.name}</p>
                                    <p style={{ marginBottom: '15px' }}><b>소&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;속 :</b> {userInfo.departmentName || '정보 없음'}</p>
                                    <p style={{ marginBottom: '15px' }}><b>직&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;위 :</b> {userInfo.position}</p>
                                    <p style={{ marginBottom: '15px' }}><b>주&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;소 :</b> {userInfo.address}</p>
                                    <p><b>재직기간 :</b> <span dangerouslySetInnerHTML={{ __html: calculatePeriod(userInfo.joinDate) }}></span></p>
                                </div>
                            </div>
                            
                            <div className="text-center" style={{ position: 'absolute', bottom: '50px', left: 0, right: 0, zIndex: 1 }}>
                                <p style={{ fontSize: '1.1rem' }}>{new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '15px' }}>
                                    <h5 style={{ fontSize: '1.5rem', margin: 0 }}>주식회사 마이크로소닉</h5>
                                    <img 
                                        src={stampImage} 
                                        alt="회사 직인" 
                                        style={{ width: '80px', height: 'auto', marginLeft: '10px' }}
                                    />
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={4} md={5}>
                    <Card>
                        <Card.Body>
                            <h5 className="mb-4">발급 기능</h5>
                            <div className="d-grid gap-2">
                                <Button
                                    variant="primary" 
                                    onClick={handleMailSend}
                                >
                                    메일 전송
                                </Button>
                                <Button
                                    variant="primary"
                                    onClick={handlePdfPrint}
                                >
                                    인쇄하기
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default CertificatePage;