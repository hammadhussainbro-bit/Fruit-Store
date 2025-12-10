/**
 * Order API
 * Handles order-related API calls
 */

import api from './axios.js';

/**
 * Create new order
 * @param {Object} orderData - Order data (items, addressType, addressFields)
 * @returns {Promise} API response with created order
 */
export const createOrder = async (orderData) => {
  const response = await api.post('/orders', orderData);
  return response.data;
};

/**
 * Get all orders (Admin only)
 * @returns {Promise} API response with orders array
 */
export const getOrders = async () => {
  const response = await api.get('/orders');
  return response.data;
};

/**
 * Get count of pending orders (Admin only)
 * @returns {Promise} API response with count
 */
export const getPendingOrdersCount = async () => {
  const response = await api.get('/orders/pending/count');
  return response.data;
};

/**
 * Accept an order (Admin only)
 * @param {string} orderId - Order ID
 * @returns {Promise} API response
 */
export const acceptOrder = async (orderId) => {
  const response = await api.put(`/orders/${orderId}/accept`);
  return response.data;
};

/**
 * Reject an order (Admin only)
 * @param {string} orderId - Order ID
 * @returns {Promise} API response
 */
export const rejectOrder = async (orderId) => {
  const response = await api.put(`/orders/${orderId}/reject`);
  return response.data;
};

/**
 * Complete an order (Admin only)
 * @param {string} orderId - Order ID
 * @returns {Promise} API response
 */
export const completeOrder = async (orderId) => {
  const response = await api.put(`/orders/${orderId}/complete`);
  return response.data;
};

/**
 * Delete an order (Admin only)
 * @param {string} orderId - Order ID
 * @returns {Promise} API response
 */
export const deleteOrder = async (orderId) => {
  const response = await api.delete(`/orders/${orderId}`);
  return response.data;
};

