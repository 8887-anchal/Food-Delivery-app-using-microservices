package com.notification_service.foodDelivery_NO.service;

import com.notification_service.foodDelivery_NO.dto.OrderPlacedEvent;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class NotificationListener {

    @Autowired private JavaMailSender mailSender;
    @Autowired private NotificationEventStore eventStore;

    @KafkaListener(topics = "order-topic", groupId = "notification-group")
    public void consumeOrderEvent(OrderPlacedEvent event) {
        if (event == null) {
            System.err.println("Received null Kafka event, skipping.");
            return;
        }
        System.out.println("Received Kafka Event: " + event);
        eventStore.addEvent(event);

        if (event.getCustomerEmail() == null || event.getCustomerEmail().isBlank()) {
            System.err.println("No customer email in event, skipping email send.");
            return;
        }

        try {
            // Only notify on important status changes
            String status = event.getStatus() == null ? "" : event.getStatus().trim().toUpperCase();
            if (!("PLACED".equals(status) || "CONFIRMED".equals(status) || "DELIVERED".equals(status) || "CANCELLED".equals(status))) {
                System.out.println("Status '" + status + "' not configured for email notifications; skipping email.");
                return;
            }

            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(event.getCustomerEmail());
            message.setSubject("Update for your order #" + event.getId() + " — " + status);
            StringBuilder body = new StringBuilder();
            body.append("Hello,\n\n");
            body.append("This is an update for your order #").append(event.getId()).append(".\n\n");
            body.append("Items:\n").append(event.getItems()).append("\n\n");
            body.append("Total: Rs.").append(event.getTotalAmount()).append("\n");
            body.append("Status: ").append(status).append("\n\n");
            body.append("If you did not place this order or need help, reply to this email.");

            message.setText(body.toString());
            mailSender.send(message);
            System.out.println("Email sent to: " + event.getCustomerEmail());
        } catch (Exception e) {
            System.err.println("Email send failed: " + e.getMessage());
        }
    }
}
