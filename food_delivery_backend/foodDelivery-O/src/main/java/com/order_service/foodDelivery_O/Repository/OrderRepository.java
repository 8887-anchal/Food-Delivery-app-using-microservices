package com.order_service.foodDelivery_O.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.order_service.foodDelivery_O.Model.Order;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    
    // 1. Keep your existing search methods for admin/dashboard filters
    List<Order> findByCustomerEmailContainingIgnoreCase(String customerEmail);
    List<Order> findByStatusIgnoreCase(String status);
    
    // 2. ADD THIS NEW METHOD: For secure, exact matching on the customer's identity
    List<Order> findByCustomerEmail(String customerEmail);
}