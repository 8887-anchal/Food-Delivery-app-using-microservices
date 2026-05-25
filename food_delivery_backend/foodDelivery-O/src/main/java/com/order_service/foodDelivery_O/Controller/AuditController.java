package com.order_service.foodDelivery_O.Controller;

import com.order_service.foodDelivery_O.Model.AuditEvent;
import com.order_service.foodDelivery_O.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class AuditController {

    private final AuditService auditService;

    @Autowired
    public AuditController(AuditService auditService) {
        this.auditService = auditService;
    }

    @GetMapping("/api/admin/audits")
    public List<AuditEvent> listAudits(@RequestParam(required = false) Long orderId) {
        if (orderId != null) return auditService.findForOrder(orderId);
        return auditService.findAll();
    }
}
