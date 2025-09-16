import React from 'react';

const EmployeeNode = ({ employee, onEmployeeClick }) => {
    if (!employee) {
        return null;
    }

    return (
        <li
            className="list-group-item list-group-item-action"
            onClick={() => onEmployeeClick(employee)}
            style={{ cursor: 'pointer' }}
        >
            <div className="d-flex w-100 justify-content-between">
                <h6 className="mb-1 fw-bold">{employee.empName} ({employee.empId})</h6>
                <small className="fw-bold">{employee.empPosition}</small>
            </div>
        </li>
    );
};

export default EmployeeNode;