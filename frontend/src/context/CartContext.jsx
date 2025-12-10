/**
 * Cart Context
 * Manages shopping cart state and localStorage persistence
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

/**
 * Cart Provider Component
 * Provides cart state and methods to all child components
 */
export const CartProvider = ({ children }) => {
  // Load cart from localStorage on mount
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  /**
   * Add item to cart or update quantity if already exists
   * @param {Object} product - Product object to add
   * @param {number} quantity - Quantity to add
   */
  const addToCart = (product, quantity = 1) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.productId === product._id);

      if (existingItem) {
        // Update quantity if item already exists
        return prevCart.map((item) =>
          item.productId === product._id
            ? { ...item, qty: item.qty + quantity }
            : item
        );
      } else {
        // Add new item to cart
        return [
          ...prevCart,
          {
            productId: product._id,
            product: product,
            qty: quantity,
            price: product.price,
          },
        ];
      }
    });
  };

  /**
   * Update quantity of item in cart
   * @param {string} productId - Product ID
   * @param {number} quantity - New quantity
   */
  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.productId === productId ? { ...item, qty: quantity } : item
      )
    );
  };

  /**
   * Remove item from cart
   * @param {string} productId - Product ID to remove
   */
  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.productId !== productId));
  };

  /**
   * Clear entire cart
   */
  const clearCart = () => {
    setCart([]);
  };

  /**
   * Calculate total items in cart
   */
  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.qty, 0);
  };

  /**
   * Calculate total price of cart
   */
  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.qty, 0);
  };

  const value = {
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartItemCount,
    getCartTotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

/**
 * Custom hook to use cart context
 */
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

