/**
 * Product API
 * Handles product-related API calls
 */

import api from './axios.js';

/**
 * Get all products with optional search and filters
 * @param {Object} params - Query parameters (search, category, inStock)
 * @returns {Promise} API response with products array
 */
export const getProducts = async (params = {}) => {
  const response = await api.get('/products', { params });
  return response.data;
};

/**
 * Get single product by ID
 * @param {string} id - Product ID
 * @returns {Promise} API response with product data
 */
export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

/**
 * Create new product (Admin only)
 * @param {Object} productData - Product data
 * @returns {Promise} API response with created product
 */
export const createProduct = async (productData) => {
  const response = await api.post('/products', productData);
  return response.data;
};

/**
 * Update product (Admin only)
 * @param {string} id - Product ID
 * @param {Object} productData - Updated product data
 * @returns {Promise} API response with updated product
 */
export const updateProduct = async (id, productData) => {
  const response = await api.put(`/products/${id}`, productData);
  return response.data;
};

/**
 * Delete product (Admin only)
 * @param {string} id - Product ID
 * @returns {Promise} API response
 */
export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

