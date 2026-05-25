package com.order_service.foodDelivery_O.service;

import com.order_service.foodDelivery_O.Model.AuditEvent;
import com.order_service.foodDelivery_O.Repository.AuditRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;

@Service
public class AuditService {

    private final AuditRepository auditRepository;

    @Autowired
    public AuditService(AuditRepository auditRepository) {
        this.auditRepository = auditRepository;
    }

    public AuditEvent record(Long orderId, String eventType, String details) {
        AuditEvent ev = new AuditEvent();
        ev.setOrderId(orderId);
        ev.setEventType(eventType);
        ev.setDetails(details);
        AuditEvent saved = auditRepository.save(ev);

        // append to an audit log file (append-only)
        try {
            Path logDir = Paths.get("logs");
            if (!Files.exists(logDir)) Files.createDirectories(logDir);
            Path logFile = logDir.resolve("order-audit.log");
            String line = OffsetDateTime.now().toString() + " | " + saved.getOrderId() + " | " + saved.getEventType() + " | " + saved.getDetails() + System.lineSeparator();
            Files.write(logFile, line.getBytes(StandardCharsets.UTF_8), StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        } catch (Exception e) {
            System.err.println("Failed to append audit log: " + e.getMessage());
        }

        return saved;
    }

    public List<AuditEvent> findForOrder(Long orderId) {
        return auditRepository.findByOrderIdOrderByCreatedAtDesc(orderId);
    }

    public List<AuditEvent> findAll() {
        return auditRepository.findAll();
    }
}
