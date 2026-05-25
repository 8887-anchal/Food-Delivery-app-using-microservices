package com.fooddelivery.restaurant.controller;

import com.fooddelivery.restaurant.entity.MenuItem;
import com.fooddelivery.restaurant.service.MenuItemService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/restaurants/{restaurantId}/menu")
public class MenuItemController {

    @Autowired
    private MenuItemService menuItemService;

    @GetMapping
    public List<MenuItem> getMenu(@PathVariable Long restaurantId,
                                  @RequestParam(defaultValue = "true") boolean availableOnly) {
        if (availableOnly) return menuItemService.getAvailableMenuByRestaurant(restaurantId);
        return menuItemService.getMenuByRestaurant(restaurantId);
    }

    @GetMapping("/{itemId}")
    public MenuItem getItem(@PathVariable Long restaurantId, @PathVariable Long itemId) {
        return menuItemService.getMenuItemById(itemId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MenuItem addItem(@PathVariable Long restaurantId, @Valid @RequestBody MenuItem item) {
        return menuItemService.addMenuItem(restaurantId, item);
    }

    @PutMapping("/{itemId}")
    public MenuItem updateItem(@PathVariable Long restaurantId,
                               @PathVariable Long itemId,
                               @Valid @RequestBody MenuItem item) {
        return menuItemService.updateMenuItem(itemId, item);
    }

    @DeleteMapping("/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItem(@PathVariable Long restaurantId, @PathVariable Long itemId) {
        menuItemService.deleteMenuItem(itemId);
    }
}
