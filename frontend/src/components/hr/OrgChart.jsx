import React, { useState, useEffect } from 'react';
import axios from 'axios';
import EmployeeDetail from './EmployeeDetail';
import 'bootstrap/dist/css/bootstrap.min.css';
import './OrgChart.css';
import { Form, Button, Card } from 'react-bootstrap';

const OrgChart = ({ onSelect, selectedEmployee }) => {
    const [orgData, setOrgData] = useState({
        ceo: null,
        manager: null,
        departments: [],
    });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [nodeMap, setNodeMap] = useState(new Map());
    const [activePath, setActivePath] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [collapsedNodes, setCollapsedNodes] = useState(new Set());
    const [searchCategory, setSearchCategory] = useState('all');
    const [orgChartKey, setOrgChartKey] = useState(Date.now());
    const [currentUser, setCurrentUser] = useState(null);

    const fetchOrgData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const API_URL = 'http://localhost:8586/api/organization/departments';
            const response = await axios.get(API_URL, { withCredentials: true });
            if (Array.isArray(response.data)) {
                const departmentsData = response.data;
                const allEmployees = departmentsData.flatMap(dept => dept.employees || []);
                const foundCeo = allEmployees.find(emp => emp.empPosition === 'CEO');
                const foundManager = allEmployees.find(emp => emp.empPosition === '총괄 관리자');

                const filteredDepartments = departmentsData.map(dept => {
                    const filteredEmployees = dept.employees ? dept.employees.filter(
                        emp => emp.empPosition !== 'CEO' && emp.empPosition !== '총괄 관리자'
                    ) : [];
                    return { ...dept, employees: filteredEmployees };
                });
                setOrgData({
                    ceo: foundCeo || null,
                    manager: foundManager || null,
                    departments: filteredDepartments
                });
            } else {
                setError("API에서 유효하지 않은 데이터 형식이 반환되었습니다.");
            }
        } catch (err) {
            console.error("데이터를 불러오는 중 오류가 발생했습니다:", err);
            setError("데이터를 불러오는 중 오류가 발생했습니다.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const fetchCurrentUser = async () => {
        try {
            const response = await axios.get('http://localhost:8586/api/organization/employees/me', { withCredentials: true });
            setCurrentUser(response.data);
        } catch (error) {
            console.error("Failed to fetch current user:", error);
            setCurrentUser(null);
        }
    };

    useEffect(() => {
        fetchOrgData();
        fetchCurrentUser();
    }, [orgChartKey]);

    useEffect(() => {
        if (!isLoading && orgData.departments) {
            const newMap = new Map();
            const { ceo, manager, departments } = orgData;
            if (ceo) newMap.set(ceo.empId, { ...ceo, parentId: null, departmentName: '경영진' });
            if (manager) newMap.set(manager.empId, { ...manager, parentId: ceo ? ceo.empId : null, departmentName: '경영진' });

            departments.forEach(dept => {
                newMap.set(dept.deptCode, { ...dept, parentId: manager ? manager.empId : (ceo ? ceo.empId : null) });
                if (dept.employees) {
                    dept.employees.forEach(emp => {
                        newMap.set(emp.empId, {
                            ...emp,
                            parentId: dept.deptCode,
                            departmentName: dept.deptName,
                            empAddr: emp.empAddr || "주소 정보 없음"
                        });
                    });
                }
            });
            setNodeMap(newMap);
        }
    }, [isLoading, orgData]);

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setSearchResults([]);
            return;
        }
        const delayDebounceFn = setTimeout(async () => {
            try {
                const response = await axios.get(`http://localhost:8586/api/organization/employees/search`, {
                    params: { name: searchTerm },
                    withCredentials: true,
                });
                setSearchResults(response.data);
            } catch (err) {
                console.error("검색 중 오류 발생:", err);
                setSearchResults([]);
            }
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm, searchCategory]);

    const toggleCollapse = (nodeId) => {
        setCollapsedNodes(prevCollapsed => {
            const newCollapsed = new Set(prevCollapsed);
            if (newCollapsed.has(nodeId)) {
                newCollapsed.delete(nodeId);
            } else {
                newCollapsed.add(nodeId);
            }
            return newCollapsed;
        });
    };

    const handleEmployeeClick = (employee) => {
        const fullEmployeeData = nodeMap.get(employee.empId) || employee;
        if (onSelect) {
            onSelect(fullEmployeeData);
        }
        const path = [];
        let currentNode = nodeMap.get(employee.empId);
        while (currentNode) {
            path.push(currentNode.empId || currentNode.deptCode);
            currentNode = nodeMap.get(currentNode.parentId);
        }
        setActivePath(path);
    };

    const handleUpdateEmployee = async (updatedData) => {
        try {
            const isHrRole = currentUser?.empRole === 'ROLE_HR';
            const isSelf = currentUser?.empId === updatedData.empId;
            if (isHrRole) {
                const dataToSend = {
                    empName: updatedData.empName,
                    empPosition: updatedData.empPosition,
                    email: updatedData.empEmail,
                    contact: updatedData.empPhone,
                    empAddr: updatedData.empAddr,
                    departmentDeptCode: updatedData.deptCode,
                };
                await axios.put(`http://localhost:8586/api/organization/employees/${updatedData.empId}`, dataToSend, { withCredentials: true });
            } else if (isSelf) {
                const dataToSend = {
                    empName: updatedData.empName,
                    empAddr: updatedData.empAddr,
                    contact: updatedData.empPhone,
                    email: updatedData.empEmail,
                };
                await axios.put(`http://localhost:8586/api/organization/my-info`, dataToSend, { withCredentials: true });
            } else {
                throw new Error("업데이트 권한이 없습니다.");
            }
            alert("사원 프로필이 성공적으로 업데이트되었습니다.");
            setOrgChartKey(Date.now());
            if (onSelect) onSelect(null);
        } catch (error) {
            console.error("사원 프로필 업데이트 실패:", error);
            alert("사원 프로필 업데이트에 실패했습니다. 관리자에게 문의하거나 권한을 확인하세요.");
        }
    };

    const handleDeleteEmployee = async (empId) => {
        if (window.confirm("정말로 이 사원 정보를 삭제하시겠습니까?")) {
            try {
                await axios.delete(`http://localhost:8586/api/organization/employees/${empId}`, { withCredentials: true });
                alert("사원 정보가 성공적으로 삭제되었습니다.");
                setOrgChartKey(Date.now());
                if (onSelect) onSelect(null);
            } catch (error) {
                console.error("사원 정보 삭제 실패:", error);
                alert("사원 정보 삭제에 실패했습니다. 관리자에게 문의하세요.");
            }
        }
    };

    const handleDragStart = (e, empId) => {
        if (currentUser?.empRole === 'ROLE_HR') {
            e.dataTransfer.setData('empId', empId);
            e.dataTransfer.effectAllowed = 'move';
        } else {
            e.preventDefault();
        }
    };

    const handleDragOver = (e) => {
        if (currentUser?.empRole === 'ROLE_HR') {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        }
    };

    const handleDrop = async (e, newDeptCode) => {
        e.preventDefault();
        // 현재 로그인된 사용자가 'ROLE_HR' 역할을 가지고 있는지 확인합니다.
        if (currentUser?.empRole !== 'ROLE_HR') {
            alert("부서 이동 권한이 없습니다. 인사팀만 사원을 이동시킬 수 있습니다.");
            return;
        }

        const empId = e.dataTransfer.getData('empId');
        if (!empId) return;

        const currentEmployee = nodeMap.get(empId);
        const newDepartment = nodeMap.get(newDeptCode);

        if (!currentEmployee || !newDepartment) {
            console.warn("유효하지 않은 사원 또는 부서 코드입니다.");
            return;
        }

        const blockedEmpIds = ['admin', 'manager', orgData.ceo?.empId, orgData.manager?.empId];
        if (blockedEmpIds.includes(empId)) {
            alert("관리자 및 특정 직책의 사원은 부서를 이동할 수 없습니다.");
            return;
        }

        if (currentEmployee.deptCode === newDeptCode) {
            alert("같은 부서로 이동할 수 없습니다.");
            return;
        }

        if (window.confirm(`${currentEmployee.empName} 사원을 ${newDepartment.deptName} 부서로 이동하시겠습니까?`)) {
            try {
                await axios.put(`http://localhost:8586/api/organization/employees/${empId}/department`,
                    { newDeptCode },
                    { withCredentials: true }
                );
                alert("부서 이동이 성공적으로 처리되었습니다.");
                setOrgChartKey(Date.now());
                if (onSelect) onSelect(null);
            } catch (err) {
                console.error("부서 이동 실패:", err);
                alert("부서 이동에 실패했습니다. 관리자에게 문의하거나 권한을 확인하세요.");
            }
        }
    };

    if (isLoading) { return <div className="p-5 text-center">Loading...</div>; }
    if (error) { return <p className="p-5 text-danger text-center">{error}</p>; }

    return (
        <div className="container-fluid mt-5">
            <h1 className="mb-5 text-center fw-bold">조직도</h1>
            <div className="orgchart-container mb-5">
                <div className="org-chart">
                    <ul>
                        {orgData.ceo && (
                            <li className="node root-node">
                                <div
                                    className={`node-content ${activePath.includes(orgData.ceo.empId) || (selectedEmployee && selectedEmployee.empId === orgData.ceo.empId) ? 'active' : ''}`}
                                    onClick={() => handleEmployeeClick(orgData.ceo)}
                                >
                                    {orgData.ceo.empName}<br />({orgData.ceo.empPosition})
                                </div>
                                {orgData.manager && (
                                    <ul>
                                        <li className="node manager-node">
                                            <div
                                                className={`node-content ${activePath.includes(orgData.manager.empId) || (selectedEmployee && selectedEmployee.empId === orgData.manager.empId) ? 'active' : ''}`}
                                                onClick={() => handleEmployeeClick(orgData.manager)}
                                            >
                                                {orgData.manager.empName}<br />({orgData.manager.empPosition})
                                                {orgData.departments && orgData.departments.length > 0 && (
                                                    <button className="btn btn-sm btn-outline-secondary ms-2" style={{ borderRadius: '50%', padding: '0px 6px' }} onClick={(e) => { e.stopPropagation(); toggleCollapse(orgData.manager.empId); }}>
                                                        {collapsedNodes.has(orgData.manager.empId) ? '+' : '-'}
                                                    </button>
                                                )}
                                            </div>
                                            {!collapsedNodes.has(orgData.manager.empId) && (
                                                <ul>
                                                    {orgData.departments.map((dept) => (
                                                        <li
                                                            key={dept.deptCode}
                                                            className="node department-node"
                                                            onDragOver={handleDragOver}
                                                            onDrop={(e) => handleDrop(e, dept.deptCode)}
                                                        >
                                                            <div className={`node-content department-title ${activePath.includes(dept.deptCode) ? 'active' : ''}`}>
                                                                {dept.deptName}
                                                                {dept.employees && dept.employees.length > 0 && (
                                                                    <button className="btn btn-sm btn-outline-secondary ms-2" style={{ borderRadius: '50%', padding: '0px 6px' }} onClick={(e) => { e.stopPropagation(); toggleCollapse(dept.deptCode); }}>
                                                                        {collapsedNodes.has(dept.deptCode) ? '+' : '-'}
                                                                    </button>
                                                                )}
                                                            </div>
                                                            {!collapsedNodes.has(dept.deptCode) && dept.employees && dept.employees.length > 0 && (
                                                                <ul>
                                                                    {dept.employees.slice().sort((a, b) => {
                                                                        if (a.empPosition === '팀장') return -1;
                                                                        if (b.empPosition === '팀장') return 1;
                                                                        return 0;
                                                                    }).map((emp) => (
                                                                        <li
                                                                            key={emp.empId}
                                                                            className="node employee-node"
                                                                            draggable={currentUser?.empRole === 'ROLE_HR'} // 드래그 가능 여부도 권한으로 제어
                                                                            onDragStart={(e) => handleDragStart(e, emp.empId)}
                                                                        >
                                                                            <div className={`node-content employee-title ${activePath.includes(emp.empId) || (selectedEmployee && selectedEmployee.empId === emp.empId) ? 'active' : ''}`} onClick={() => handleEmployeeClick(emp)}>
                                                                                {emp.empName}<br />({emp.empPosition})
                                                                            </div>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            )}
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </li>
                                    </ul>
                                )}
                            </li>
                        )}
                    </ul>
                </div>
            </div>
            <div className="row justify-content-center align-items-start mt-4">
                <div className="col-lg-5 col-md-8 mb-4">
                    <EmployeeDetail
                        employee={selectedEmployee}
                        currentUser={currentUser}
                        onUpdate={handleUpdateEmployee}
                        onDelete={handleDeleteEmployee}
                    />
                </div>
                <div className="col-lg-4 col-md-8 mb-4 position-relative">
                    <h5>직원 검색</h5>
                    <div className="input-group">
                        <select className="form-select" style={{ flex: '0 0 100px' }} value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)}>
                            <option value="name">전체</option>
                        </select>
                        <input type="text" className="form-control" placeholder="검색어 입력..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        <button className="btn btn-primary">검색</button>
                    </div>
                    {searchResults.length > 0 && (
                        <ul className="list-group mt-1" style={{ position: 'absolute', zIndex: 1000, width: '100%', top: '100%' }}>
                            {searchResults.map(emp => (
                                <li key={emp.empId} className="list-group-item list-group-item-action" style={{ cursor: 'pointer' }} onClick={() => {
                                    handleEmployeeClick(emp);
                                    setSearchTerm(''); setSearchResults([]);
                                }}>
                                    {emp.empName} ({emp.empPosition}) - {emp.deptName || '부서 없음'}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrgChart;