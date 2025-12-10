/**
 * Cart Animation Component
 * Animates product image flying to cart icon
 */

import { useEffect } from 'react';
import { motion, useAnimation } from 'framer-motion';

const CartAnimation = ({ product, onComplete }) => {
  const controls = useAnimation();

  useEffect(() => {
    const animateToCart = () => {
      const cartIcon = document.querySelector('[data-cart-icon]');
      if (!cartIcon) {
        onComplete();
        return;
      }

      const cartRect = cartIcon.getBoundingClientRect();
      const startX = window.innerWidth / 2;
      const startY = window.innerHeight / 2;
      const endX = cartRect.left + cartRect.width / 2;
      const endY = cartRect.top + cartRect.height / 2;

      controls.start({
        x: endX - startX,
        y: endY - startY,
        scale: 0.3,
        rotate: 360,
        opacity: [1, 1, 0.8, 0],
        transition: {
          duration: 0.8,
          ease: [0.25, 0.46, 0.45, 0.94],
          onComplete: onComplete,
        },
      });
    };

    // Small delay to ensure DOM is ready
    setTimeout(animateToCart, 10);
  }, [controls, onComplete]);

  return (
    <motion.div
      className="fixed top-1/2 left-1/2 z-50 pointer-events-none"
      initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
      animate={controls}
      style={{ x: 0, y: 0 }}
    >
      <motion.img
        src={product.imageUrl || 'https://via.placeholder.com/300x300?text=Fruit'}
        alt={product.name}
        className="w-20 h-20 rounded-full object-cover shadow-2xl border-4 border-white"
        style={{ rotate: 0 }}
      />
    </motion.div>
  );
};

export default CartAnimation;
