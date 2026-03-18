package com.erp.springboot.hr.repository;

import com.erp.springboot.hr.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, String> {
	
	long countByStatus(String status);

    @Query("SELECT a FROM Attendance a WHERE a.employee.empId = :empId ORDER BY a.attendanceDate DESC")
    List<Attendance> findAttendanceByEmployeeId(@Param("empId") String empId);
    
    @Query("SELECT a FROM Attendance a WHERE a.employee.department.deptCode = :deptCode AND a.status = 'PENDING' ORDER BY a.attendanceDate ASC")
    List<Attendance> findPendingRequestsByDepartment(@Param("deptCode") String deptCode);

    @Query("SELECT a, a.employee.empName, a.employee.empId FROM Attendance a JOIN FETCH a.employee WHERE a.approver.empId = :approverId AND a.status = 'PENDING' ORDER BY a.attendanceDate ASC")
    List<Object[]> findPendingRequestsWithRequesterInfoByApproverId(@Param("approverId") String approverId);
    
    @Query("SELECT a, a.employee.empName, a.employee.empId FROM Attendance a JOIN FETCH a.employee WHERE a.employee.empId = :empId ORDER BY a.attendanceDate DESC")
    List<Object[]> findAttendanceRecordsWithRequesterInfo(@Param("empId") String empId);
    
    @Query("SELECT a FROM Attendance a WHERE a.employee.empId = :empId AND a.status = 'APPROVED'")
    List<Attendance> findApprovedRequestsByEmployeeId(@Param("empId") String empId);
    
    @Query("SELECT a FROM Attendance a JOIN FETCH a.employee e WHERE e.department.deptCode = :deptCode AND a.status = 'PENDING' ORDER BY a.attendanceDate ASC")
    List<Attendance> findPendingRequestsByDeptCode(@Param("deptCode") String deptCode);
}