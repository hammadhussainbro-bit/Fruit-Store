/**
 * Navbar Component
 * Main navigation bar with cart icon and admin link
 * Enhanced with animations and vibrant styling
 */

import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { getCartItemCount } = useCart();
  const cartItemCount = getCartItemCount();
  const isAdmin = localStorage.getItem('token');
  const location = useLocation();

  const navLinks = [
    { path: '/home', label: 'Home' },
    { path: '/', label: 'Catalogue' },
    { path: '/cart', label: 'Cart' },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15 }}
      className="bg-white/95 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b-2 border-orange-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/home" className="flex items-center space-x-3 group">
            <motion.span
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
              className="text-4xl font-bold"
            >
              🍎
            </motion.span>
            <motion.span
              className="text-2xl font-extrabold gradient-text"
              whileHover={{ scale: 1.05 }}
            >
              Hammad Fruit Store
            </motion.span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="relative group"
              >
                <motion.span
                  className={`text-gray-700 font-semibold text-lg transition-colors ${
                    location.pathname === link.path
                      ? 'text-orange-600'
                      : 'hover:text-orange-500'
                  }`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {link.label}
                </motion.span>
                {location.pathname === link.path && (
                  <motion.div
                    layoutId="underline"
                    className="absolute -bottom-1 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            ))}

            {/* Cart Link with Badge */}
            <Link
              to="/cart"
              data-cart-icon
              className="relative text-gray-700 hover:text-orange-600 font-semibold text-lg transition-colors"
            >
              <motion.span
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
              >
                🛒
              </motion.span>
              {cartItemCount > 0 && (
                <motion.span
                  key={cartItemCount}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="absolute -top-2 -right-4 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center shadow-lg"
                >
                  {cartItemCount}
                </motion.span>
              )}
            </Link>

            {/* Admin Link */}
            {isAdmin ? (
              <Link
                to="/admin/products"
                className="relative group"
              >
                <motion.span
                  className={`text-gray-700 font-semibold text-lg transition-colors ${
                    location.pathname.startsWith('/admin')
                      ? 'text-orange-600'
                      : 'hover:text-orange-500'
                  }`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Admin
                </motion.span>
                {location.pathname.startsWith('/admin') && (
                  <motion.div
                    layoutId="adminUnderline"
                    className="absolute -bottom-1 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            ) : (
              <Link
                to="/admin/login"
                className="relative group"
              >
                <motion.span
                  className="text-gray-700 hover:text-orange-500 font-semibold text-lg transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Admin Login
                </motion.span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
