
package com.vitaberry.backend.controller;

import com.vitaberry.backend.dto.CreateOrderRequest;
import com.vitaberry.backend.dto.OrderResponse;
import com.vitaberry.backend.dto.UpdateOrderStatusRequest;
import com.vitaberry.backend.entity.OrderStatus;
import com.vitaberry.backend.service.OrderService;
import com.vitaberry.backend.dto.CheckoutSummaryResponse;
import java.security.Principal;


import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // Create order
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse createOrder(
            Principal principal,
            @RequestBody CreateOrderRequest request) {

        return orderService.createOrder(
                principal.getName(), request);
    }

    // Get customer's orders
    @GetMapping
    public List<OrderResponse> getMyOrders(
            Principal principal) {

        return orderService.getMyOrders(
                principal.getName());
    }

    // Get order by ID
    @GetMapping("/{id}")
    public OrderResponse getMyOrder(
            Principal principal,
            @PathVariable Long id) {

        return orderService.getMyOrder(
                principal.getName(), id);
    }

    // Cancel order
    @PutMapping("/{id}/cancel")
    public OrderResponse cancelOrder(
            Principal principal,
            @PathVariable Long id) {

        return orderService.cancelOrder(
                principal.getName(), id);
    }

    // Admin: Get all orders
    @GetMapping("/admin")
    public List<OrderResponse> getAllOrders() {

        return orderService.getAllOrders();
    }

    // Admin: Filter orders by status
    @GetMapping("/admin/status/{status}")
    public List<OrderResponse> getOrdersByStatus(
            @PathVariable OrderStatus status) {

        return orderService.getOrdersByStatus(status);
    }

    // Admin: Update order status
    @PutMapping("/admin/{id}/status")
    public OrderResponse updateOrderStatus(
            @PathVariable Long id,
            @RequestBody UpdateOrderStatusRequest request) {

        return orderService.updateOrderStatus(
                id, request.status());
    }
    @GetMapping("/checkout-summary")
    public CheckoutSummaryResponse getCheckoutSummary(
            Principal principal) {

        return orderService.getCheckoutSummary(
                principal.getName());
    }

}
