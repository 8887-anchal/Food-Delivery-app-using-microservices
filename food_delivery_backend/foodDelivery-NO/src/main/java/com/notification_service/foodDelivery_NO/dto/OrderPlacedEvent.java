package com.notification_service.foodDelivery_NO.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @ToString
public class OrderPlacedEvent {
    private Long id;
    private String customerEmail;
    private String items;
    private Double totalAmount;
    private String status;
}
