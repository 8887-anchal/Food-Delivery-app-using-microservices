package com.order_service.foodDelivery_O.Controller;

import com.order_service.foodDelivery_O.Model.Order;
import com.order_service.foodDelivery_O.dto.OrderRequest;
import com.order_service.foodDelivery_O.dto.OrderUpdateRequest;
import com.order_service.foodDelivery_O.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    @Autowired
    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // Both USER and ADMIN accounts can view their own specific orders
    @GetMapping("/my-orders")
    @PreAuthorize("hasAnyAuthority('USER', 'ADMIN')")
    public List<Order> getMyOrders(Authentication authentication) {
        String customerEmail = authentication.getName();
        return orderService.getOrdersByCustomer(customerEmail);
    }

    // Only administrators can search or list all global orders
    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Order> getOrders(
            @RequestParam(required = false) String customerEmail,
            @RequestParam(required = false) String status) {
        return orderService.searchOrders(customerEmail, status);
    }

    // Admins can see any specific order details
    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Order getOrder(@PathVariable Long id) {
        return orderService.getOrderById(id);
    }

    @GetMapping("/{id}/status")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, String> getOrderStatus(@PathVariable Long id) {
        Order order = orderService.getOrderById(id);
        return Map.of("id", String.valueOf(order.getId()), "status", order.getStatus());
    }

    @GetMapping("/{id}/audit")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<?> getOrderAudit(@PathVariable Long id) {
        return orderService.getAuditForOrder(id);
    }

    // Users or admins can place new orders
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyAuthority('USER', 'ADMIN')")
    public Order placeOrder(@Valid @RequestBody OrderRequest request, Authentication authentication) {
        request.setCustomerEmail(authentication.getName());
        return orderService.placeOrder(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Order updateOrder(@PathVariable Long id, @Valid @RequestBody OrderUpdateRequest request) {
        return orderService.updateOrder(id, request);
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyAuthority('USER', 'ADMIN')")
    public Order cancelOrder(@PathVariable Long id, Authentication authentication) {
        Order order = orderService.getOrderById(id);
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ADMIN"));

        if (!isAdmin && !order.getCustomerEmail().equalsIgnoreCase(authentication.getName())) {
            throw new AccessDeniedException("Cannot cancel an order for another user.");
        }
        return orderService.cancelOrder(id);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Order updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        OrderUpdateRequest req = new OrderUpdateRequest();
        req.setStatus(status);
        return orderService.updateOrder(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('ADMIN')")
    public void deleteOrder(@PathVariable Long id) {
        orderService.deleteOrder(id);
    }
}