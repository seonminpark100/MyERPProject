import React, { useState } from 'react';
import EmployeeNode from './EmployeeNode';

const DepartmentNode = ({ department, onEmployeeClick }) => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleOpen = () => {
        setIsOpen(!isOpen);
    };

    return (
        <li className="list-group-item">
            <div 
                onClick={toggleOpen} 
                style={{ cursor: 'pointer' }} 
                className="d-flex w-100 justify-content-between align-items-center py-2"
            >
                <div>
                    <strong>{department.deptName}</strong>
                </div>
                <span className="badge bg-secondary rounded-pill">
                    {department.employees ? department.employees.length : 0}명
                </span>
            </div>
            {isOpen && (
                <ul className="list-unstyled ms-4 mt-2">
                    {department.employees && department.employees.length > 0 ? (
                        department.employees.map((employee, index) => (
                            <EmployeeNode
                                key={employee.empId || index}
                                employee={employee}
                                onEmployeeClick={onEmployeeClick}
                            />
                        ))
                    ) : (
                        <li className="list-group-item text-muted">사원 정보가 없습니다.</li>
                    )}
                </ul>
            )}
        </li>
    );
};

export default DepartmentNode;