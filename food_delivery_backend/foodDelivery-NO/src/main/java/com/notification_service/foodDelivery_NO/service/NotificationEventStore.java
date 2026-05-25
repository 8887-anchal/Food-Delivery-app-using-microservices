package com.notification_service.foodDelivery_NO.service;

import com.notification_service.foodDelivery_NO.dto.OrderPlacedEvent;
import org.springframework.stereotype.Component;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Component
public class NotificationEventStore {
    private final List<OrderPlacedEvent> events = Collections.synchronizedList(new ArrayList<>());

    public void addEvent(OrderPlacedEvent event) {
        events.add(event);
    }

    public List<OrderPlacedEvent> getEvents() {
        return Collections.unmodifiableList(events);
    }
}
