package com.order_service.foodDelivery_O.Model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.OffsetDateTime;

@Entity
@Table(name = "order_audit")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AuditEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long orderId;

    private String eventType;

    private String details;

    @CreationTimestamp
    @Column(updatable = false)
    private OffsetDateTime createdAt;
}
