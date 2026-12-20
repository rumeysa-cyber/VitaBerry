
package com.vitaberry.backend.service;

import com.vitaberry.backend.dto.CreateOrderRequest;
import com.vitaberry.backend.dto.OrderItemResponse;
import com.vitaberry.backend.dto.OrderResponse;
import com.vitaberry.backend.entity.*;
import com.vitaberry.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import com.vitaberry.backend.dto.CheckoutSummaryResponse;


@Service
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private static final BigDecimal SHIPPING_FEE =
            new BigDecimal("100.00");

    private static final BigDecimal FREE_SHIPPING_THRESHOLD =
            new BigDecimal("1000.00");
    private BigDecimal calculateShippingFee(BigDecimal subtotal) {
        if (subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0) {
            return BigDecimal.ZERO;
        }

        return SHIPPING_FEE;
    }
   public OrderService(
        OrderRepository orderRepository,
        OrderItemRepository orderItemRepository,
        CartItemRepository cartItemRepository,
        ProductRepository productRepository,
        UserRepository userRepository,
        AddressRepository addressRepository) {

    this.orderRepository = orderRepository;
    this.orderItemRepository = orderItemRepository;
    this.cartItemRepository = cartItemRepository;
    this.productRepository = productRepository;
    this.userRepository = userRepository;
    this.addressRepository = addressRepository;
}

    // Find current user
    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));
    }

    // Create order
    public OrderResponse createOrder(
            String email,
            CreateOrderRequest request) {

        validateOrderRequest(request);

        User user = userRepository
                .findByEmailForUpdate(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"));

        List<CartItem> cartItems = new ArrayList<>(
                cartItemRepository.findByUserId(user.getId()));

        if (cartItems.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Shopping cart is empty");
        }

        cartItems.sort(Comparator.comparing(
                item -> item.getProduct().getId()));

        Order order = new Order();

        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        if (request.addressId() != null) {

            Address address = addressRepository
                    .findByIdAndUserId(
                            request.addressId(), user.getId())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Address not found"));

            String fullAddress =
                    address.getFullName() + ", " +
                            address.getAddressLine() + ", " +
                            address.getNeighborhood() + ", " +
                            address.getDistrict() + ", " +
                            address.getCity();

            if (address.getPostalCode() != null &&
                    !address.getPostalCode().isBlank()) {

                fullAddress += " " + address.getPostalCode();
            }

            if (fullAddress.length() > 1000) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Shipping address is too long");
            }

            order.setShippingAddress(fullAddress);
            order.setPhone(address.getPhone());

        } else {

            order.setShippingAddress(
                    request.shippingAddress().trim());

            order.setPhone(request.phone().trim());
        }
        order.setNote(request.note());
        order.setTotalPrice(BigDecimal.ZERO);

        order = orderRepository.save(order);

        BigDecimal totalPrice = BigDecimal.ZERO;


        for (CartItem cartItem : cartItems) {

            Product product = productRepository
                    .findByIdForUpdate(
                            cartItem.getProduct().getId())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Product not found"));

            int quantity = cartItem.getQuantity();

            if (quantity <= 0 ||
                    !Boolean.TRUE.equals(product.getActive()) ||
                    product.getStock() == null ||
                    product.getStock() < quantity) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Product unavailable or insufficient stock: "
                                + product.getName());
            }

            BigDecimal subtotal = product.getPrice()
                    .multiply(BigDecimal.valueOf(quantity));

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setQuantity(quantity);
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setSubtotal(subtotal);

            orderItemRepository.save(orderItem);

            product.setStock(
                    product.getStock() - quantity);

            productRepository.save(product);

            totalPrice = totalPrice.add(subtotal);
        }

// Calculate shipping after all products are processed
        BigDecimal shippingFee = calculateShippingFee(totalPrice);

        order.setShippingFee(shippingFee);
        order.setTotalPrice(totalPrice.add(shippingFee));

        orderRepository.save(order);

        cartItemRepository.deleteByUserId(user.getId());

        return toOrderResponse(order);
    }
        // Get customer's order history
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(String email) {

        User user = getUser(email);

        return orderRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toOrderResponse)
                .toList();
    }

    // Get customer's order by ID
    @Transactional(readOnly = true)
    public OrderResponse getMyOrder(
            String email, Long orderId) {

        User user = getUser(email);

        Order order = orderRepository
                .findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));

        return toOrderResponse(order);
    }

    // Cancel customer's order
    public OrderResponse cancelOrder(
            String email, Long orderId) {

        User user = getUser(email);

        Order order = getOrderForUpdate(orderId);

        if (!order.getUser().getId().equals(user.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Order not found");
        }

        if (order.getStatus() != OrderStatus.PENDING &&
            order.getStatus() != OrderStatus.CONFIRMED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order cannot be cancelled");
        }

        restoreStock(order);

        order.setStatus(OrderStatus.CANCELLED);

        return toOrderResponse(
                orderRepository.saveAndFlush(order));
    }

    // Admin: Get all orders
    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {

        return orderRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toOrderResponse)
                .toList();
    }

    // Admin: Get orders by status
    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersByStatus(
            OrderStatus status) {

        return orderRepository
                .findByStatusOrderByCreatedAtDesc(status)
                .stream()
                .map(this::toOrderResponse)
                .toList();
    }

    // Admin: Update order status
    public OrderResponse updateOrderStatus(
            Long orderId, OrderStatus newStatus) {

        Order order = getOrderForUpdate(orderId);

        OrderStatus currentStatus = order.getStatus();

        if (newStatus == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order status is required");
        }

        if (currentStatus == newStatus) {
            return toOrderResponse(order);
        }

        boolean validTransition = switch (currentStatus) {

            case PENDING ->
                    newStatus == OrderStatus.CONFIRMED ||
                    newStatus == OrderStatus.CANCELLED;

            case CONFIRMED ->
                    newStatus == OrderStatus.PREPARING ||
                    newStatus == OrderStatus.CANCELLED;

            case PREPARING ->
                    newStatus == OrderStatus.SHIPPED ||
                    newStatus == OrderStatus.CANCELLED;

            case SHIPPED ->
                    newStatus == OrderStatus.DELIVERED;

            case DELIVERED, CANCELLED -> false;
        };

        if (!validTransition) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid order status transition");
        }

        if (newStatus == OrderStatus.CANCELLED) {
            restoreStock(order);
        }

        order.setStatus(newStatus);

        return toOrderResponse(
                orderRepository.saveAndFlush(order));
    }

    // Lock order
    private Order getOrderForUpdate(Long orderId) {

        return orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));
    }

    // Restore product stock after cancellation
    private void restoreStock(Order order) {

        List<OrderItem> items = new ArrayList<>(
                orderItemRepository.findByOrderId(
                        order.getId()));

        items.sort(Comparator.comparing(
                item -> item.getProduct().getId()));

        for (OrderItem item : items) {

            Product product = productRepository
                    .findByIdForUpdate(
                        item.getProduct().getId())
                    .orElseThrow(() ->
                        new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Product not found"));

            product.setStock(Math.addExact(
                    product.getStock(),
                    item.getQuantity()));

            productRepository.save(product);
        }
    }

    // Validate order information
    private void validateOrderRequest(
        CreateOrderRequest request) {

    if (request == null) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Order information is required");
    }

    if (request.addressId() != null &&
        request.addressId() <= 0) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid address ID");
    }

    if (request.addressId() == null) {

        if (request.shippingAddress() == null ||
            request.shippingAddress().isBlank() ||
            request.shippingAddress().length() > 1000 ||
            request.phone() == null ||
            request.phone().isBlank() ||
            request.phone().length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid shipping information");
        }
    }

    if (request.note() != null &&
        request.note().length() > 1000) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Order note is too long");
    }
}

    // Convert order entity to DTO
    private OrderResponse toOrderResponse(Order order) {

        List<OrderItemResponse> items =
                orderItemRepository
                    .findByOrderId(order.getId())
                    .stream()
                        .map(item -> new OrderItemResponse(
                                item.getId(),
                                item.getProduct().getId(),
                                item.getProductName(),
                                item.getProduct().getWeight(),
                                item.getQuantity(),
                                item.getUnitPrice(),
                                item.getSubtotal()
                        ))
                    .toList();

        User user = order.getUser();

        return new OrderResponse(
                order.getId(),
                user.getId(),
                user.getFirstName() + " "
                        + user.getLastName(),
                user.getEmail(),
                items,
                order.getTotalPrice().subtract(order.getShippingFee()),
                order.getShippingFee(),
                order.getTotalPrice(),
                order.getStatus(),
                order.getShippingAddress(),
                order.getPhone(),
                order.getNote(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public CheckoutSummaryResponse getCheckoutSummary(String email) {

        User user = getUser(email);

        List<CartItem> cartItems =
                cartItemRepository.findByUserId(user.getId());

        if (cartItems.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Shopping cart is empty");
        }

        BigDecimal subtotal = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {

            Product product = cartItem.getProduct();
            int quantity = cartItem.getQuantity();

            if (quantity <= 0 ||
                    !Boolean.TRUE.equals(product.getActive()) ||
                    product.getStock() == null ||
                    product.getStock() < quantity) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Product unavailable or insufficient stock: "
                                + product.getName());
            }

            subtotal = subtotal.add(
                    product.getPrice().multiply(
                            BigDecimal.valueOf(quantity)));
        }

        BigDecimal shippingFee = calculateShippingFee(subtotal);

        BigDecimal totalPrice = subtotal.add(shippingFee);

        BigDecimal remainingForFreeShipping =
                FREE_SHIPPING_THRESHOLD
                        .subtract(subtotal)
                        .max(BigDecimal.ZERO);

        return new CheckoutSummaryResponse(
                subtotal,
                shippingFee,
                totalPrice,
                FREE_SHIPPING_THRESHOLD,
                remainingForFreeShipping
        );
    }

}
