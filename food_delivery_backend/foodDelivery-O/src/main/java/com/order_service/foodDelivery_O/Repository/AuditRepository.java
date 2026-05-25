package com.order_service.foodDelivery_O.Repository;

import com.order_service.foodDelivery_O.Model.AuditEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditRepository extends JpaRepository<AuditEvent, Long> {
    List<AuditEvent> findByOrderIdOrderByCreatedAtDesc(Long orderId);
}
