
import api from './axios';

export const getAddresses = async () => {
  const response = await api.get('/addresses');
  return response.data;
};

export const getAddressById = async (id) => {
  const response = await api.get(`/addresses/${id}`);
  return response.data;
};

export const getDefaultAddress = async () => {
  const response = await api.get('/addresses/default');
  return response.data;
};

export const createAddress = async (address) => {
  const response = await api.post('/addresses', address);
  return response.data;
};

export const updateAddress = async (id, address) => {
  const response = await api.put(
    `/addresses/${id}`,
    address
  );

  return response.data;
};

export const deleteAddress = async (id) => {
  await api.delete(`/addresses/${id}`);
};

export const setDefaultAddress = async (id) => {
  const response = await api.put(
    `/addresses/${id}/default`
  );

  return response.data;
};
