/**
 * Cart Page
 * Displays cart items with quantity controls and checkout button
 * Enhanced with vibrant animations
 */

import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, getCartTotal } = useCart();
  const total = getCartTotal();

  const handleQuantityChange = (productId, newQty) => {
    updateQuantity(productId, newQty);
    toast.success('Cart updated');
  };

  const handleRemove = (productId, productName) => {
    removeFromCart(productId);
    toast.success(`${productName} removed from cart`);
  };

  if (cart.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
      >
        <div className="text-center">
          <motion.h1
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="text-4xl font-extrabold gradient-text mb-4"
          >
            Your Cart
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-gray-500 text-lg mb-8"
          >
            Your cart is empty
          </motion.p>
          <Link to="/">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary inline-block"
            >
              Continue Shopping
            </motion.button>
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl font-extrabold gradient-text mb-8"
      >
        Your Cart
      </motion.h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {cart.map((item, index) => (
              <motion.div
                key={item.productId}
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ delay: index * 0.1 }}
                className="card p-5"
              >
                <div className="flex gap-4">
                  {/* Product Image */}
                  <motion.img
                    src={item.product.imageUrl || 'https://via.placeholder.com/300x300?text=Fruit'}
                    alt={item.product.name}
                    className="w-24 h-24 object-cover rounded-xl"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    onError={(e) => {
                      const placeholder = `https://ui-avatars.com/api/?name=${encodeURIComponent(item.product.name)}&background=22c55e&color=fff&size=96`;
                      if (e.target.src !== placeholder) {
                        e.target.src = placeholder;
                      } else {
                        e.target.src = 'https://via.placeholder.com/96x96?text=Fruit';
                      }
                    }}
                  />

                  {/* Product Info */}
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">
                      {item.product.name}
                    </h3>
                    <p className="text-gray-600 mb-2">
                      Rs. {item.price.toFixed(2)} / {item.product?.unit || 'per kg'}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-4">
                      <motion.div
                        className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden"
                        whileHover={{ scale: 1.05 }}
                      >
                        <motion.button
                          onClick={() => handleQuantityChange(item.productId, item.qty - 1)}
                          className="px-4 py-2 hover:bg-orange-100 transition-colors font-bold"
                          whileHover={{ backgroundColor: '#fed7aa' }}
                          whileTap={{ scale: 0.9 }}
                        >
                          −
                        </motion.button>
                        <motion.span
                          key={item.qty}
                          initial={{ scale: 1.2 }}
                          animate={{ scale: 1 }}
                          className="px-6 py-2 min-w-[3rem] text-center font-semibold bg-gradient-to-r from-orange-50 to-yellow-50"
                        >
                          {item.qty}
                        </motion.span>
                        <motion.button
                          onClick={() => handleQuantityChange(item.productId, item.qty + 1)}
                          className="px-4 py-2 hover:bg-orange-100 transition-colors font-bold"
                          whileHover={{ backgroundColor: '#fed7aa' }}
                          whileTap={{ scale: 0.9 }}
                        >
                          +
                        </motion.button>
                      </motion.div>

                      <motion.button
                        onClick={() => handleRemove(item.productId, item.product.name)}
                        className="text-red-600 hover:text-red-700 font-semibold"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        Remove
                      </motion.button>
                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="text-right">
                    <motion.p
                      key={item.price * item.qty}
                      initial={{ scale: 1.2, color: '#f97316' }}
                      animate={{ scale: 1, color: '#1f2937' }}
                      className="text-xl font-bold text-gray-800"
                    >
                      Rs. {(item.price * item.qty).toFixed(2)}
                    </motion.p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6 sticky top-24 bg-gradient-to-br from-orange-50 to-yellow-50 border-2 border-orange-200"
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-gray-700 font-semibold">
                <span>Subtotal</span>
                <motion.span
                  key={total}
                  initial={{ scale: 1.1, color: '#f97316' }}
                  animate={{ scale: 1, color: '#1f2937' }}
                >
                  Rs. {total.toFixed(2)}
                </motion.span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax</span>
                <span>Rs. 0.00</span>
              </div>
              <div className="border-t-2 border-orange-300 pt-3 mt-3">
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
            </div>
            <Link to="/checkout">
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary w-full text-center block mb-3"
              >
                Proceed to Checkout
              </motion.button>
            </Link>
            <Link to="/">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-secondary w-full text-center block"
              >
                Continue Shopping
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
