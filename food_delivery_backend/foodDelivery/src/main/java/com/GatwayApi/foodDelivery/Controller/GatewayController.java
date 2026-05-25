package com.GatwayApi.foodDelivery.Controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping; // Imported RequestMapping
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/gateway") // Adds base path mapping for all endpoints in this controller
public class GatewayController {

    // Handles the root URL (http://localhost:8000/gateway)
    @GetMapping("")
    public Map<String, Object> gatewayHome() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("message", "Food Delivery API Gateway is running smoothly.");
        response.put("code", 200);
        return response;
    }

    // Handles fallback URL (http://localhost:8000/gateway/fallback/order)
    @GetMapping("/fallback/order")
    public Map<String, String> orderFallback() {
        Map<String, String> response = new HashMap<>();
        response.put("error", "Service Unavailable");
        response.put("message", "Order Service is taking longer to respond than expected. Please try again later.");
        return response;
    }
}