package com.order_service.foodDelivery_O.service;

import com.order_service.foodDelivery_O.Model.Order;
import com.order_service.foodDelivery_O.Repository.OrderRepository;
import com.order_service.foodDelivery_O.dto.OrderRequest;
import com.order_service.foodDelivery_O.dto.OrderUpdateRequest;
import com.order_service.foodDelivery_O.exception.OrderNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.KafkaException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final KafkaTemplate<String, Order> kafkaTemplate;
    private final AuditService auditService;

    @Autowired
    public OrderService(OrderRepository orderRepository, KafkaTemplate<String, Order> kafkaTemplate, AuditService auditService) {
        this.orderRepository = orderRepository;
        this.kafkaTemplate = kafkaTemplate;
        this.auditService = auditService;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }
    public List<Order> getOrdersByCustomer(String email) {
        return orderRepository.findByCustomerEmail(email);
    }
    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(id));
    }

    public List<Order> searchOrders(String customerEmail, String status) {
        if (customerEmail != null && !customerEmail.isBlank() && status != null && !status.isBlank()) {
            return orderRepository.findByCustomerEmailContainingIgnoreCase(customerEmail).stream()
                    .filter(order -> order.getStatus() != null && order.getStatus().equalsIgnoreCase(status))
                    .toList();
        }
        if (status != null && !status.isBlank()) {
            return orderRepository.findByStatusIgnoreCase(status);
        }
        if (customerEmail == null || customerEmail.isBlank()) {
            return getAllOrders();
        }
        return orderRepository.findByCustomerEmailContainingIgnoreCase(customerEmail);
    }

    @Transactional
    public Order placeOrder(OrderRequest request) {
        Order order = new Order();
        order.setCustomerEmail(request.getCustomerEmail());
        order.setItems(request.getItems());
        order.setTotalAmount(request.getTotalAmount());
        order.setStatus("PLACED");

        Order savedOrder = orderRepository.save(order);
        publishOrderEvent(savedOrder);
        auditService.record(savedOrder.getId(), "PLACED", "Order placed by " + savedOrder.getCustomerEmail());
        return savedOrder;
    }

    @Transactional
    public Order updateOrder(Long id, OrderUpdateRequest request) {
        Order order = getOrderById(id);

        if (request.getItems() != null && !request.getItems().isBlank()) {
            order.setItems(request.getItems());
        }
        if (request.getTotalAmount() != null) {
            order.setTotalAmount(request.getTotalAmount());
        }
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            order.setStatus(request.getStatus().trim().toUpperCase());
        }

        Order updatedOrder = orderRepository.save(order);
        publishOrderEvent(updatedOrder);
        auditService.record(updatedOrder.getId(), "UPDATED", "Order updated: " + request.toString());
        return updatedOrder;
    }

    @Transactional
    public Order cancelOrder(Long id) {
        Order order = getOrderById(id);
        order.setStatus("CANCELLED");

        Order cancelledOrder = orderRepository.save(order);
        publishOrderEvent(cancelledOrder);
        auditService.record(cancelledOrder.getId(), "CANCELLED", "Order cancelled programmatically");
        return cancelledOrder;
    }

    @Transactional
    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new OrderNotFoundException(id);
        }
        orderRepository.deleteById(id);
    }

    public java.util.List<com.order_service.foodDelivery_O.Model.AuditEvent> getAuditForOrder(Long orderId) {
        return auditService.findForOrder(orderId);
    }

    private void publishOrderEvent(Order order) {
        try {
            kafkaTemplate.send("order-topic", order);
        } catch (KafkaException ex) {
            System.err.println("Order event publish failed: " + ex.getMessage());
        }
    }
}
