/**
 * Order Success Page
 * Professional animated confirmation page after order placement
 */

import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Confetti from '../components/Confetti';

const OrderSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [orderData, setOrderData] = useState(null);
  const [orderNumber, setOrderNumber] = useState('');

  useEffect(() => {
    // Get order data from location state
    if (location.state?.orderData) {
      setOrderData(location.state.orderData);
      // Generate a random order number
      const randomOrderNum = `ORD-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
      setOrderNumber(randomOrderNum);
    } else {
      // If no order data, redirect to home
      navigate('/', { replace: true });
    }
  }, [location, navigate]);

  if (!orderData) {
    return null;
  }

  const { items, addressType, addressFields, total, subtotal } = orderData;

  return (
    <>
      <Confetti />
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-orange-50 relative overflow-hidden">
        {/* Animated background fruits */}
        {['🍎', '🍊', '🍌', '🍇', '🍓', '🍑', '🥭', '🍉'].map((fruit, i) => (
          <motion.div
            key={i}
            className="absolute text-6xl opacity-10"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              rotate: 0,
            }}
            animate={{
              rotate: 360,
              y: Math.random() * window.innerHeight,
              x: Math.random() * window.innerWidth,
            }}
            transition={{
              duration: 15 + Math.random() * 15,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            {fruit}
          </motion.div>
        ))}

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
          {/* Success Header */}
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100 }}
            className="text-center mb-12"
          >
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                repeatDelay: 1,
              }}
              className="text-9xl mb-6"
            >
              🎉
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-5xl md:text-6xl font-extrabold gradient-text mb-4"
            >
              Order Placed Successfully!
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-xl text-gray-700 font-semibold"
            >
              Thank you for your purchase! Your order is being processed.
            </motion.p>
          </motion.div>

          {/* Order Number Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: 'spring' }}
            className="card p-8 mb-6 bg-gradient-to-r from-orange-100 to-yellow-100 border-4 border-orange-300"
          >
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-600 mb-2">Order Number</p>
              <motion.p
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
                className="text-3xl font-extrabold gradient-text font-mono"
              >
                {orderNumber}
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-sm text-gray-600 mt-2"
              >
                Please save this number for your records
              </motion.p>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Order Summary */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="card p-6 bg-white"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span>📦</span> Order Summary
              </h2>
              <div className="space-y-3 mb-4">
                {items.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="flex justify-between items-center p-3 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{item.product?.name || 'Product'}</p>
                      <p className="text-sm text-gray-600">Quantity: {item.qty}</p>
                    </div>
                    <p className="text-lg font-bold gradient-text">
                      Rs. {(item.price * item.qty).toFixed(2)}
                    </p>
                  </motion.div>
                ))}
              </div>
              <div className="border-t-2 border-orange-200 pt-4 space-y-2">
                <div className="flex justify-between text-gray-700">
                  <span className="font-semibold">Subtotal:</span>
                  <span className="font-bold">Rs. {subtotal?.toFixed(2) || total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-2xl font-extrabold gradient-text">
                  <span>Total:</span>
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

            {/* Delivery Information */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="card p-6 bg-white"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span>🚚</span> Delivery Information
              </h2>
              <div className="space-y-4">
                {addressFields?.name && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Customer Name</p>
                    <p className="text-lg font-bold text-gray-800 bg-gradient-to-r from-blue-100 to-purple-100 p-3 rounded-lg">
                      {addressFields.name}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">Delivery Type</p>
                  <p className="text-lg font-bold text-gray-800 capitalize bg-gradient-to-r from-green-100 to-emerald-100 p-3 rounded-lg">
                    {addressType}
                  </p>
                </div>
                {addressType === 'delivery' && addressFields && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="space-y-2 bg-gradient-to-br from-blue-50 to-purple-50 p-4 rounded-lg"
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-1">Address</p>
                      <p className="text-gray-800">
                        {addressFields.street}
                        <br />
                        {addressFields.city}, {addressFields.state} {addressFields.zipCode}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-600 mb-1">Phone</p>
                      <p className="text-gray-800 font-semibold">{addressFields.phone}</p>
                    </div>
                  </motion.div>
                )}
                {addressType === 'pickup' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="bg-gradient-to-br from-yellow-50 to-orange-50 p-4 rounded-lg"
                  >
                    <p className="text-gray-800 font-semibold">
                      You can pick up your order from our store during business hours.
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Payment Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="card p-6 mb-6 bg-gradient-to-r from-green-100 to-emerald-100 border-2 border-green-400"
          >
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="text-4xl"
              >
                💳
              </motion.div>
              <div>
                <p className="text-lg font-bold text-gray-800">Payment Status</p>
                <p className="text-green-700 font-semibold">✓ Payment Completed Successfully</p>
              </div>
            </div>
          </motion.div>

          {/* Next Steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="card p-6 mb-6 bg-gradient-to-br from-purple-50 to-pink-50"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-3">What's Next?</h3>
            <ul className="space-y-2 text-gray-700">
              <motion.li
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                className="flex items-start gap-2"
              >
                <span className="text-xl">📧</span>
                <span>You will receive an email confirmation shortly</span>
              </motion.li>
              <motion.li
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 }}
                className="flex items-start gap-2"
              >
                <span className="text-xl">📱</span>
                <span>We'll notify you when your order is ready for {addressType === 'delivery' ? 'delivery' : 'pickup'}</span>
              </motion.li>
              <motion.li
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.0 }}
                className="flex items-start gap-2"
              >
                <span className="text-xl">⏱️</span>
                <span>Estimated {addressType === 'delivery' ? 'delivery' : 'pickup'} time: 30-45 minutes</span>
              </motion.li>
            </ul>
          </motion.div>

          {/* Action Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex justify-center"
          >
            <motion.button
              onClick={() => navigate('/')}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary text-lg font-bold py-4 px-12"
            >
              Continue Shopping
            </motion.button>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default OrderSuccess;

