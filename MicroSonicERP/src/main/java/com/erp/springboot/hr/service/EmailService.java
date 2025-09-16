package com.erp.springboot.hr.service; // 🟢 패키지 경로는 실제 위치에 맞게 확인해주세요.

import com.erp.springboot.hr.dto.PayslipDetailDTO; // 🟢 상세 DTO로 import 변경
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendSimpleEmail(String to, String subject, String text) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        mailSender.send(message);
    }

    public void sendEmailWithAttachment(String to, String subject, String text, MultipartFile attachment) throws MessagingException, IOException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true);

        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(text);

        if (attachment != null && !attachment.isEmpty()) {
            helper.addAttachment(attachment.getOriginalFilename(), new ByteArrayResource(attachment.getBytes()));
        }

        mailSender.send(message);
    }

    public void sendHtmlEmail(String to, String subject, String htmlContent) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true);

        mailSender.send(message);
    }


    public String createPayslipHtml(PayslipDetailDTO payslip) {
        StringBuilder sb = new StringBuilder();
        sb.append("<html><body style='font-family: Arial, sans-serif;'>");
        sb.append("<div style='border: 1px solid #ddd; padding: 20px; max-width: 600px; margin: auto;'>");
        sb.append("<h2>급여 명세서 (").append(payslip.getPaymentYearMonth()).append(")</h2><hr>");
        sb.append("<p><strong>사원 ID:</strong> ").append(payslip.getEmpId()).append("</p><hr>");

        sb.append("<h3>지급 내역</h3>");
        sb.append("<table style='width: 100%; border-collapse: collapse;'>");
        payslip.getItems().stream().filter(item -> "지급".equals(item.getItemType()))
            .forEach(item -> sb.append("<tr><td style='padding: 8px; border: 1px solid #ddd;'>").append(item.getItemName())
            .append("</td><td style='padding: 8px; border: 1px solid #ddd; text-align: right;'>")
            .append(String.format("%,d", item.getAmount().longValue())).append(" 원</td></tr>"));
        sb.append("</table>");
        sb.append("<p style='text-align: right;'><strong>지급 총액: ").append(String.format("%,d", payslip.getSalaryTotalAmount().longValue())).append(" 원</strong></p>");

        sb.append("<h3>공제 내역</h3>");
        sb.append("<table style='width: 100%; border-collapse: collapse;'>");
        payslip.getItems().stream().filter(item -> "공제".equals(item.getItemType()))
             .forEach(item -> sb.append("<tr><td style='padding: 8px; border: 1px solid #ddd;'>").append(item.getItemName())
             .append("</td><td style='padding: 8px; border: 1px solid #ddd; text-align: right;'>")
             .append(String.format("%,d", item.getAmount().longValue())).append(" 원</td></tr>"));
        sb.append("</table>");
        sb.append("<p style='text-align: right;'><strong>공제 총액: ").append(String.format("%,d", payslip.getTotalDeduction().longValue())).append(" 원</strong></p>");

        sb.append("<hr>");
        sb.append("<h3 style='text-align: right;'>실지급액: ").append(String.format("%,d", payslip.getNetPay().longValue())).append(" 원</h3>");

        if (payslip.getCalculationBases() != null && !payslip.getCalculationBases().isEmpty()) {
            sb.append("<hr><h3>계산 방법</h3>");
            sb.append("<table style='width: 100%; border-collapse: collapse; font-size: 0.9em; text-align: left;'>");
            sb.append("<thead><tr><th style='padding: 5px; border: 1px solid #ddd;'>구분</th><th style='padding: 5px; border: 1px solid #ddd;'>산출 방법</th><th style='padding: 5px; border: 1px solid #ddd; text-align: right;'>금액(원)</th></tr></thead><tbody>");
            payslip.getCalculationBases().forEach(basis -> 
                sb.append("<tr><td style='padding: 5px; border: 1px solid #ddd;'>").append(basis.getItemName())
                .append("</td><td style='padding: 5px; border: 1px solid #ddd;'>").append(basis.getCalculationFormula())
                .append("</td><td style='padding: 5px; border: 1px solid #ddd; text-align: right;'>")
                .append(String.format("%,d", basis.getCalculatedAmount().longValue())).append(" 원</td></tr>")
            );
            sb.append("</tbody></table>");
        }

        sb.append("</div></body></html>");

        return sb.toString();
    }
}