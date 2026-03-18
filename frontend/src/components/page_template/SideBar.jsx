import React, { useState, useEffect } from "react";
import { Nav } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";

const SideBarStyles = () => (
    <style>{`
        .sidebar {
            background-color: #fff; /* 흰색 배경 */
            height: 50vh;
            padding: 20px 10px;
            border-right: 1px solid #e9ecef; /* 부드러운 경계선 */
            display: flex;
            flex-direction: column;
        }

        .sidebar .flex-column {
            flex-grow: 1;
        }

        .sideElement {
            padding: 12px 20px 8px 20px;
            color: #888;
            font-weight: 600;
            font-size: 0.8rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }

        .sideLink, .sideLinkDetail {
            padding: 10px 20px;
            color: #495057;
            text-decoration: none;
            display: flex;
            align-items: center;
            border-radius: 8px;
            margin: 4px 0;
            font-weight: 500;
            transition: all 0.2s ease-in-out;
            flex-grow: 1;
        }

        .sideLinkDetail {
            padding-left: 30px; /* 들여쓰기 */
        }

        .sideLink:hover, .sideLinkDetail:hover {
            background-color: #f0f7ff; /* 은은한 하늘색 호버 */
            color: #0d6efd;
        }

        #activatedLink, #activatedLink:hover {
            background-color: #0d6efd;
            color: white;
            font-weight: 600;
            box-shadow: 0 4px 12px rgba(0, 123, 255, 0.2);
        }

        hr {
            margin: 15px 10px;
            border-color: #e9ecef;
        }
    `}</style>
);

function SideBar() {
    const location = useLocation();
    const [userRole, setUserRole] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchUserRole = async () => {
            try {
                const response = await axios.get('http://localhost:8586/api/organization/employees/me', {
                    withCredentials: true,
                });
                // ⭐ 수정된 부분: response.data.role -> response.data.empRole
                setUserRole(response.data.empRole); 
            } catch (error) {
                console.error("사용자 권한 정보 로딩 실패:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserRole();
    }, []);

    const isActive = (path) => location.pathname.includes(path);

    // 로딩 중일 때는 아무것도 렌더링하지 않음
    if (isLoading) {
        return null;
    }

    return (
        <>
            <SideBarStyles />
            <div className="sidebar">
                <Nav className="flex-column">
                    <Nav.Link className="sideLink" as={Link} to="/" id={location.pathname === "/" ? "activatedLink" : ""}>
                        홈
                    </Nav.Link>
                    <hr />
                    <div className="sideElement">그룹웨어</div>
                    <Nav className="sb-sidenav-menu-nested flex-column">
                        <Nav.Link
                            className="sideLinkDetail"
                            id={isActive("/groupware") ? "activatedLink" : ""}
                            as={Link}
                            to="/groupware"
                        >
                            그룹웨어 홈
                        </Nav.Link>
                    </Nav>
                    <div className="sideElement">회계관리</div>
                    <Nav className="sb-sidenav-menu-nested flex-column">
                        <Nav.Link
                            className="sideLinkDetail"
                            id={isActive("/accounting/transactions/create") ? "activatedLink" : ""}
                            as={Link}
                            to="/accounting/transactions/create"
                        >
                            전표 생성
                        </Nav.Link>
                        <Nav.Link
                            className="sideLinkDetail"
                            id={isActive("/accounting/transactions/my-submissions") ? "activatedLink" : ""}
                            as={Link}
                            to="/accounting/transactions/my-submissions"
                        >
                            전표 상태 확인
                        </Nav.Link>
                        <Nav.Link
                            className="sideLinkDetail"
                            id={isActive("/approvals") ? "activatedLink" : ""}
                            as={Link}
                            to="/approvals"
                        >
                            결재함
                        </Nav.Link>
                        <Nav.Link
                            className="sideLinkDetail"
                            id={isActive("/accounting/transactions/my-references") ? "activatedLink" : ""}
                            as={Link}
                            to="/accounting/transactions/my-references"
                        >
                            참조 문서
                        </Nav.Link>
                        <Nav.Link
                            className="sideLinkDetail"
                            id={isActive("/accounting/reports/monthly-finance") ? "activatedLink" : ""}
                            as={Link}
                            to="/accounting/reports/monthly-finance"
                        >
                            월간 재무 요약
                        </Nav.Link>
                    </Nav>
                    <div className="sideElement">인사관리</div>
                    <Nav className="sb-sidenav-menu-nested flex-column">
                        <Nav.Link className="sideLinkDetail" id={isActive("/hr/management") ? "activatedLink" : ""} as={Link} to="/hr/management">
                            조직도/증명서/휴가
                        </Nav.Link>
                        {userRole === 'ROLE_HR' && (
                            <Nav.Link className="sideLinkDetail" id={isActive("/hr/salary") ? "activatedLink" : ""} as={Link} to="/hr/salary">
                                급여 관리
                            </Nav.Link>
                        )}
                        <Nav.Link className="sideLinkDetail" id={isActive("/benefits") ? "activatedLink" : ""} as={Link} to="/benefits">
                            복리후생
                        </Nav.Link>
                    </Nav>
                </Nav>
            </div>
        </>
    );
}

export default SideBar;