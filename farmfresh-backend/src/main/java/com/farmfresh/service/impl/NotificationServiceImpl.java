package com.farmfresh.service.impl;

import com.farmfresh.entity.Order;
import com.farmfresh.entity.User;
import com.farmfresh.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {
    
    private final org.springframework.mail.javamail.JavaMailSender mailSender;

    @Override
    public void sendOrderConfirmation(Order order) {
        User user = order.getCustomer().getUser();
        String email = user.getEmail();
        String phone = user.getPhone();

        String messageContent = String.format(
            "Hello %s!\n\nYour order #%d covers %d products and has been placed successfully.\nTotal Amount: ₹%.2f.\nDelivery Address: %s.",
            user.getUsername(), order.getId(), order.getOrderItems() != null ? order.getOrderItems().size() : 0, order.getTotalAmount(), order.getDeliveryAddress()
        );

        // Send Email
        try {
            org.springframework.mail.SimpleMailMessage emailMessage = new org.springframework.mail.SimpleMailMessage();
            emailMessage.setTo(email);
            emailMessage.setSubject("Order Confirmation #" + order.getId());
            emailMessage.setText(messageContent);
            mailSender.send(emailMessage);
            log.info("Email sent successfully to {}", email);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", email, e.getMessage());
        }

        // Send SMS (Placeholder for real SMS API like Twilio or Msg91)
        if (phone != null && !phone.isEmpty()) {
            try {
                // To implement real SMS, use a service like:
                // twilioService.sendSms(phone, messageContent);
                log.info("Sending real SMS to {}: {}", phone, messageContent);
                // System.out.println("--------------------------------------------------");
                // System.out.println("SMS SENT TO: " + phone);
                // System.out.println("MESSAGE: " + messageContent);
                // System.out.println("--------------------------------------------------");
            } catch (Exception e) {
                log.error("Failed to send SMS to {}: {}", phone, e.getMessage());
            }
        }
    }
}
