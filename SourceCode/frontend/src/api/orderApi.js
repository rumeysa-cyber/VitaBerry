
import api from './axios';

// Create a new order
export const createOrder = async (order) => {
  const response = await api.post('/orders', order);
  return response.data;
};

// Get customer's orders
export const getOrders = async () => {
  const response = await api.get('/orders');
  return response.data;
};

// Get order details
export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

// Cancel an order
export const cancelOrder = async (id) => {
  const response = await api.put(`/orders/${id}/cancel`);
  return response.data;
};

// Admin - Get all orders
export const getAllOrders = async () => {
  const response = await api.get('/orders/admin');
  return response.data;
};

// Admin - Filter orders by status
export const getOrdersByStatus = async (status) => {
  const response = await api.get(
    `/orders/admin/status/${status}`
  );
  return response.data;
};

// Admin - Update order status
export const updateOrderStatus = async (id, status) => {
  const response = await api.put(
    `/orders/admin/${id}/status`,
    { status }
  );

  return response.data;

};
export const getCheckoutSummary = async () => {
  const response = await api.get('/orders/checkout-summary');
  return response.data;
};
