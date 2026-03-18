package com.erp.springboot.hr;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.Authentication;

import com.erp.springboot.hr.dto.GroupwareNoticeDTO;
import com.erp.springboot.hr.dto.GroupwareSummaryDTO;
import com.erp.springboot.hr.entity.ApprovalStatus;
import com.erp.springboot.hr.repository.AttendanceRepository;
import com.erp.springboot.hr.repository.EmployeeRepository;
import com.erp.springboot.hr.repository.TransactionSlipRepository;
import com.erp.springboot.hr.service.OrganizationService;

@ExtendWith(MockitoExtension.class)
class GroupwareControllerTest {

    @Mock
    private OrganizationService organizationService;

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private AttendanceRepository attendanceRepository;

    @Mock
    private TransactionSlipRepository transactionSlipRepository;

    @Test
    void getSummaryReturnsUnauthorizedWhenAuthenticationMissing() {
        GroupwareController controller = new GroupwareController(
                organizationService,
                employeeRepository,
                attendanceRepository,
                transactionSlipRepository);

        var response = controller.getSummary(null);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void getSummaryReturnsAggregatedCountsForCurrentUser() {
        GroupwareController controller = new GroupwareController(
                organizationService,
                employeeRepository,
                attendanceRepository,
                transactionSlipRepository);
        Authentication auth = new TestingAuthenticationToken("user1", "pw");

        when(organizationService.getEmployeeIdByUsername("user1")).thenReturn("E1001");
        when(employeeRepository.count()).thenReturn(25L);
        when(attendanceRepository.countByStatus("PENDING")).thenReturn(4L);
        when(transactionSlipRepository.countByStatus(ApprovalStatus.PENDING)).thenReturn(7L);
        when(transactionSlipRepository.countByStatusAndAuthor_EmpId(ApprovalStatus.PENDING, "E1001")).thenReturn(2L);
        when(transactionSlipRepository.countByAuthor_EmpId("E1001")).thenReturn(12L);

        var response = controller.getSummary(auth);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        GroupwareSummaryDTO body = response.getBody();
        assertThat(body).isNotNull();
        assertThat(body.getTotalEmployees()).isEqualTo(25L);
        assertThat(body.getPendingAttendances()).isEqualTo(4L);
        assertThat(body.getPendingTransactions()).isEqualTo(7L);
        assertThat(body.getMyPendingTransactions()).isEqualTo(2L);
        assertThat(body.getMySubmittedTransactions()).isEqualTo(12L);
    }

    @Test
    void getNoticesReturnsStaticNoticeList() {
        GroupwareController controller = new GroupwareController(
                organizationService,
                employeeRepository,
                attendanceRepository,
                transactionSlipRepository);

        var response = controller.getNotices();

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        List<GroupwareNoticeDTO> body = response.getBody();
        assertThat(body).isNotNull();
        assertThat(body).hasSize(4);
    }
}