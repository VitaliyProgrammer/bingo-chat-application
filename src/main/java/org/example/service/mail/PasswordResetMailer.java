package org.example.service.mail;

import java.time.Duration;
import java.util.Locale;
import lombok.extern.slf4j.Slf4j;
import org.example.entity.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.MessageSource;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

@Slf4j
@Component
public class PasswordResetMailer {

    private final JavaMailSender mailSender;

    private final MessageSource messageSource;

    private final String sender;

    private final String frontendUrl;

    public PasswordResetMailer(JavaMailSender mailSender,
                               MessageSource messageSource,
                               @Value("${bingo.mail.from}") String sender,
                               @Value("${bingo.frontend-url}") String frontendUrl) {
        this.mailSender = mailSender;
        this.messageSource = messageSource;
        this.sender = sender;
        this.frontendUrl = frontendUrl;
    }

    @Async("eventExecutor")
    public void sendResetLink(User user, String token, Duration lifetime) {

        Locale locale = user.getPreferredLanguage().toLocale();
        String link = UriComponentsBuilder.fromUriString(frontendUrl)
                .path("/reset-password")
                .queryParam("token", token)
                .toUriString();

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(sender);
        message.setTo(user.getEmail());
        message.setSubject(messageSource.getMessage("mail.passwordReset.subject", null, locale));
        message.setText(messageSource.getMessage("mail.passwordReset.body",
                new Object[] {user.getFirstName(), link, lifetime.toMinutes()}, locale));

        try {
            mailSender.send(message);
        } catch (MailException exception) {
            log.warn("Password reset email to user {} was not sent: {}",
                    user.getId(), exception.getMessage());
        }
    }
}
