package com.order_service.foodDelivery_O.dto;

import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrderUpdateRequest {
    private String items;

    @PositiveOrZero(message = "Total amount must be zero or positive")
    private Double totalAmount;

    private String status;
}
