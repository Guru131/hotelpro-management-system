package com.hotel.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Async
    public void sendPasswordResetEmail(String to, String token, String userName) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, "Hotel Management Admin");
            helper.setTo(to);
            helper.setSubject("Password Reset Request - Official");

            String resetLink = frontendUrl + "/forgot-password?token=" + token;

            String htmlContent = buildCorporateEmailTemplate(userName, resetLink);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Password reset email sent to {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to {}", to, e);
            throw new RuntimeException("Failed to send email. Please try again later.");
        }
    }

    private String buildCorporateEmailTemplate(String name, String resetLink) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f4f7f6; margin: 0; padding: 0; }
                    .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
                    .header { background: linear-gradient(135deg, #1e293b, #0f172a); color: #ffffff; padding: 30px; text-align: center; }
                    .header h1 { margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 0.5px; }
                    .content { padding: 40px 30px; color: #334155; line-height: 1.6; }
                    .content p { margin: 0 0 20px; font-size: 16px; }
                    .btn-container { text-align: center; margin: 35px 0; }
                    .btn { display: inline-block; background-color: #3b82f6; color: #ffffff !important; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 600; font-size: 16px; transition: background-color 0.3s; }
                    .btn:hover { background-color: #2563eb; }
                    .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 13px; color: #64748b; border-top: 1px solid #e2e8f0; }
                    .warning { font-size: 14px; color: #64748b; margin-top: 30px; padding-top: 20px; border-top: 1px dashed #cbd5e1; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Security Notification</h1>
                    </div>
                    <div class="content">
                        <p>Dear <strong>%s</strong>,</p>
                        <p>We received a formal request to reset the password associated with your account in the system.</p>
                        <p>If you initiated this request, please click the secure button below to proceed with setting up a new password.</p>
                        
                        <div class="btn-container">
                            <a href="%s" class="btn">Reset Password</a>
                        </div>
                        
                        <p class="warning">
                            <strong>Security Notice:</strong> This link will expire in 15 minutes. If you did not request a password reset, please ignore this email or contact the IT administration team immediately. Your account remains secure.
                        </p>
                    </div>
                    <div class="footer">
                        &copy; 2024 Hotel Corporate Management. All rights reserved.<br>
                        This is an automated administrative message. Please do not reply.
                    </div>
                </div>
            </body>
            </html>
            """.formatted(name, resetLink);
    }
}
