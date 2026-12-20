
import api from "./axios";

export const getProducts = async () => {
  const response = await api.get("/products");
  return response.data;
};

export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

export const getProductsByCategory = async (category) => {
  const response = await api.get(
    `/products/category/${encodeURIComponent(category)}`
  );
  return response.data;
};

export const searchProducts = async (name) => {
  const response = await api.get("/products/search", {
    params: { name },
  });
  return response.data;
};
// Admin - Get all products
export const getAdminProducts = async () => {
  const response = await api.get('/products/admin');
  return response.data;
};

// Admin - Get product details
export const getAdminProductById = async (id) => {
  const response = await api.get(`/products/admin/${id}`);
  return response.data;
};

// Admin - Create product
export const createProduct = async (product) => {
  const response = await api.post('/products', product);
  return response.data;
};

// Admin - Update product
export const updateProduct = async (id, product) => {
  const response = await api.put(`/products/${id}`, product);
  return response.data;
};

// Admin - Deactivate product
export const deleteProduct = async (id) => {
  await api.delete(`/products/${id}`);
};