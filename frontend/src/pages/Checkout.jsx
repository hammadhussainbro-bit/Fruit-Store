/**
 * Checkout Page
 * Handles order placement with delivery/pickup options
 * Enhanced with vibrant animations
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { createOrder } from '../api/orderApi';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const Checkout = () => {
  const { cart, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [addressType, setAddressType] = useState('delivery');
  const [rememberMe, setRememberMe] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
  });

  // Load saved form data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('checkoutFormData');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setFormData(parsed);
        setRememberMe(true);
        // Also restore address type if saved
        if (parsed.addressType) {
          setAddressType(parsed.addressType);
        }
      } catch (error) {
        console.error('Error loading saved form data:', error);
      }
    }
  }, []);

  const total = getCartTotal();

  // Redirect if cart is empty
  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRememberMeChange = (e) => {
    const checked = e.target.checked;
    setRememberMe(checked);
    
    if (checked) {
      // Save form data to localStorage
      const dataToSave = {
        ...formData,
        addressType,
      };
      localStorage.setItem('checkoutFormData', JSON.stringify(dataToSave));
    } else {
      // Remove saved data
      localStorage.removeItem('checkoutFormData');
    }
  };

  // Update saved data whenever form data changes (if remember me is checked)
  useEffect(() => {
    if (rememberMe) {
      const dataToSave = {
        ...formData,
        addressType,
      };
      localStorage.setItem('checkoutFormData', JSON.stringify(dataToSave));
    }
  }, [formData, addressType, rememberMe]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate name
    if (!formData.name || formData.name.trim() === '') {
      toast.error('Please enter your name');
      return;
    }

    // Validate delivery address if delivery is selected
    if (addressType === 'delivery') {
      const { street, city, state, zipCode, phone } = formData;
      if (!street || !city || !state || !zipCode || !phone) {
        toast.error('Please fill in all delivery address fields');
        return;
      }
    }

    // Validate all cart items have required fields
    const invalidItems = cart.filter(item => !item.productId || !item.qty || item.qty < 1);
    if (invalidItems.length > 0) {
      toast.error('Some items in your cart are invalid. Please refresh and try again.');
      console.error('Invalid cart items:', invalidItems);
      return;
    }

    try {
      setLoading(true);

      // Prepare order data
      const orderData = {
        items: cart.map((item) => {
          if (!item.productId) {
            console.error('Invalid cart item:', item);
            throw new Error(`Invalid cart item: missing productId`);
          }
          return {
            productId: item.productId,
            qty: item.qty || 1,
            price: item.price || 0,
          };
        }),
        addressType,
        addressFields: addressType === 'delivery' ? {
          ...formData,
          name: formData.name,
        } : {
          name: formData.name,
        },
      };

      console.log('Order data being sent:', JSON.stringify(orderData, null, 2));

      // Create order
      const response = await createOrder(orderData);

      if (response.success) {
        // Prepare order data for success page
        const successOrderData = {
          items: cart.map(item => ({
            product: item.product,
            qty: item.qty,
            price: item.price,
          })),
          addressType,
          addressFields: addressType === 'delivery' ? {
            ...formData,
            name: formData.name,
          } : {
            name: formData.name,
          },
          total,
          subtotal: total, // You can calculate subtotal if needed
        };

        // Clear cart
        clearCart();

        // Navigate to success page with order data
        navigate('/order-success', {
          state: { orderData: successOrderData },
          replace: true,
        });
      } else {
        toast.error(response.message || 'Failed to place order');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message || 
                          'Failed to place order. Please try again.';
      toast.error(errorMessage);
      console.error('Error creating order:', error);
      console.error('Error details:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl font-extrabold gradient-text mb-8"
      >
        Checkout
      </motion.h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6 bg-gradient-to-br from-blue-50 to-purple-50"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Customer Information</h2>
          <motion.div
            whileFocus={{ scale: 1.02 }}
            className="mb-4"
          >
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="Enter your full name"
              className="input-field"
            />
          </motion.div>
        </motion.div>

        {/* Address Type Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-6 bg-gradient-to-br from-orange-50 to-yellow-50"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Delivery Option</h2>
          <div className="flex gap-6">
            {['delivery', 'pickup'].map((type) => (
              <motion.label
                key={type}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-3 cursor-pointer p-4 rounded-xl border-2 transition-all"
                style={{
                  borderColor: addressType === type ? '#f97316' : '#e5e7eb',
                  backgroundColor: addressType === type ? '#fff7ed' : 'white',
                }}
              >
                <input
                  type="radio"
                  name="addressType"
                  value={type}
                  checked={addressType === type}
                  onChange={(e) => setAddressType(e.target.value)}
                  className="w-5 h-5 text-orange-600"
                />
                <span className="text-gray-700 font-semibold capitalize">{type}</span>
              </motion.label>
            ))}
          </div>
        </motion.div>

        {/* Delivery Address Fields (conditional) */}
        <AnimatePresence>
          {addressType === 'delivery' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="card p-6 overflow-hidden"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Delivery Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <motion.div
                  className="md:col-span-2"
                  whileFocus={{ scale: 1.02 }}
                >
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                  />
                </motion.div>
                <motion.div whileFocus={{ scale: 1.02 }}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                  />
                </motion.div>
                <motion.div whileFocus={{ scale: 1.02 }}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">State *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                  />
                </motion.div>
                <motion.div whileFocus={{ scale: 1.02 }}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    ZIP Code *
                  </label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                  />
                </motion.div>
                <motion.div whileFocus={{ scale: 1.02 }}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                  />
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Order Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6 bg-gradient-to-br from-green-50 to-yellow-50"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Order Summary</h2>
          <div className="space-y-2 mb-4">
            {cart.map((item) => (
              <div key={item.productId} className="flex justify-between text-gray-700 font-semibold">
                <span>
                  {item.product.name} x {item.qty}
                </span>
                <motion.span
                  key={item.price * item.qty}
                  initial={{ scale: 1.1 }}
                  animate={{ scale: 1 }}
                >
                  Rs. {(item.price * item.qty).toFixed(2)}
                </motion.span>
              </div>
            ))}
          </div>
          <div className="border-t-2 border-orange-300 pt-3">
            <div className="flex justify-between text-2xl font-extrabold gradient-text">
              <span>Total</span>
              <motion.span
                key={total}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
              >
                Rs. {total.toFixed(2)}
              </motion.span>
            </div>
          </div>
        </motion.div>

        {/* Payment Info (Mock) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6 bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-300"
        >
          <h2 className="text-xl font-bold text-gray-800 mb-2">💳 Payment</h2>
          <p className="text-gray-700">
            This is a mock payment. Clicking "Place Order" will simulate a successful payment.
          </p>
        </motion.div>

        {/* Remember Me Checkbox */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="card p-4 bg-gradient-to-br from-green-50 to-emerald-50"
        >
          <motion.label
            whileHover={{ scale: 1.02 }}
            className="flex items-center gap-3 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={handleRememberMeChange}
              className="w-5 h-5 text-orange-600 rounded focus:ring-2 focus:ring-orange-500 cursor-pointer"
            />
            <span className="text-gray-700 font-semibold">
              💾 Remember my details for next time
            </span>
          </motion.label>
          <p className="text-sm text-gray-600 mt-2 ml-8">
            Your information will be saved locally and prefilled on your next order
          </p>
        </motion.div>

        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex gap-4"
        >
          <motion.button
            type="button"
            onClick={() => navigate('/cart')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-secondary flex-1"
          >
            Back to Cart
          </motion.button>
          <motion.button
            type="submit"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary flex-1 text-lg"
          >
            Place Order (Mock Payment)
          </motion.button>
        </motion.div>
      </form>
    </div>
  );
};

export default Checkout;
