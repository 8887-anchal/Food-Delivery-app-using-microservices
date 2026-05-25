package com.notification_service.foodDelivery_NO.controller;

import com.notification_service.foodDelivery_NO.dto.OrderPlacedEvent;
import com.notification_service.foodDelivery_NO.service.NotificationEventStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.lang.management.ManagementFactory;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationStatusController {

    @Autowired private NotificationEventStore eventStore;

    @GetMapping("/events")
    public List<OrderPlacedEvent> getEvents() {
        return eventStore.getEvents();
    }

    @GetMapping("/events/{id}")
    public OrderPlacedEvent getEvent(@PathVariable Long id) {
        return eventStore.getEvents().stream()
                .filter(e -> id.equals(e.getId()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Event not found: " + id));
    }

    @GetMapping("/status")
    public Map<String, Object> getStatus() {
        long uptimeMs = ManagementFactory.getRuntimeMXBean().getUptime();
        return Map.of(
                "service", "notification-service",
                "status", "UP",
                "uptimeSeconds", uptimeMs / 1000,
                "javaVersion", System.getProperty("java.version"),
                "os", System.getProperty("os.name") + " " + System.getProperty("os.arch")
        );
    }
}
