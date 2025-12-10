/**
 * Product Card Component
 * Displays individual product in the catalogue with vibrant animations
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import CartAnimation from './CartAnimation';
import toast from 'react-hot-toast';

const ProductCard = ({ product, index }) => {
  const { addToCart } = useCart();
  const isInStock = product.qtyAvailable > 0;
  const [showAnimation, setShowAnimation] = useState(false);
  const [activeOffer, setActiveOffer] = useState(null);

  useEffect(() => {
    const loadOffers = () => {
      const saved = localStorage.getItem('homepageData');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          if (data.offers && Array.isArray(data.offers)) {
            const offer = data.offers.find((o) => o.active === true && o.discount > 0);
            if (offer) {
              // Check if offer applies to this product
              if (offer.applyTo === 'all' || (offer.selectedProducts && offer.selectedProducts.includes(product._id))) {
                setActiveOffer(offer);
                return;
              }
            }
          }
          setActiveOffer(null);
        } catch (error) {
          console.error('Error loading offers:', error);
          setActiveOffer(null);
        }
      } else {
        setActiveOffer(null);
      }
    };
    loadOffers();
    
    // Listen for homepage data updates
    const handleUpdate = () => {
      loadOffers();
    };
    window.addEventListener('homepageDataUpdated', handleUpdate);
    
    // Also listen for storage changes (in case localStorage is updated from another tab)
    window.addEventListener('storage', handleUpdate);
    
    return () => {
      window.removeEventListener('homepageDataUpdated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [product._id]);

  const calculateDiscountedPrice = () => {
    if (!activeOffer) return product.price;
    return product.price * (1 - activeOffer.discount / 100);
  };

  const discountedPrice = calculateDiscountedPrice();
  const hasDiscount = activeOffer && activeOffer.discount > 0;

  const handleAddToCart = () => {
    if (!isInStock) {
      toast.error('Product is out of stock');
      return;
    }
    setShowAnimation(true);
    setTimeout(() => {
      // Use discounted price if offer is active
      const priceToUse = hasDiscount ? discountedPrice : product.price;
      addToCart({ ...product, price: priceToUse }, 1);
      toast.success(`${product.name} added to cart!`);
      setShowAnimation(false);
    }, 800);
  };

  // Color gradients based on category
  const categoryColors = {
    citrus: 'from-yellow-400 to-orange-400',
    berry: 'from-pink-400 to-red-400',
    tropical: 'from-green-400 to-yellow-400',
    stone: 'from-orange-300 to-pink-300',
    pome: 'from-red-300 to-orange-300',
    other: 'from-purple-300 to-pink-300',
  };

  const gradientClass = categoryColors[product.category] || categoryColors.other;

  return (
    <>
      {showAnimation && (
        <CartAnimation product={product} onComplete={() => setShowAnimation(false)} />
      )}
      <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: index * 0.1,
        type: 'spring',
        stiffness: 100,
        damping: 15,
      }}
      className="card group"
      style={{
        transform: 'translateY(0) scale(1)',
        transition: 'transform 0.15s ease-out, box-shadow 0.15s ease-out'
      }}
    >
      {/* Product Image with Gradient Background */}
      <div className={`relative h-48 bg-gradient-to-br ${gradientClass} overflow-hidden`}>
        <motion.img
          src={product.imageUrl || 'https://via.placeholder.com/300x300?text=Fruit'}
          alt={product.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            const placeholder = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=22c55e&color=fff&size=200`;
            if (e.target.src !== placeholder) {
              e.target.src = placeholder;
            } else {
              e.target.style.display = 'none';
              e.target.parentElement.innerHTML = `<div class="w-full h-full flex items-center justify-center text-6xl">🍎</div>`;
            }
          }}
          loading="lazy"
          whileHover={{ 
            scale: 1.05,
            transition: { duration: 0.15, ease: 'easeOut' }
          }}
          style={{
            transition: 'transform 0.15s ease-out'
          }}
        />
        {!isInStock && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm"
          >
            <span className="text-white font-bold text-xl">Out of Stock</span>
          </motion.div>
        )}
        {/* Discount Badge */}
        {hasDiscount && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-xl border-2 border-white z-10"
          >
            -{activeOffer.discount}%
          </motion.div>
        )}
        {/* Stock Badge */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold ${
            isInStock
              ? 'bg-green-500 text-white shadow-lg'
              : 'bg-red-500 text-white shadow-lg'
          }`}
        >
          {isInStock ? `${product.qtyAvailable} left` : 'Sold Out'}
        </motion.div>
      </div>

      {/* Product Info */}
      <div className="p-5">
        <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-orange-600 transition-colors">
          {product.name}
        </h3>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-col">
            {hasDiscount ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-extrabold gradient-text">
                    Rs. {discountedPrice.toFixed(2)}
                  </span>
                  <span className="text-sm text-gray-600 font-semibold">/ {product.unit || 'per kg'}</span>
                </div>
                <span className="text-lg text-gray-400 line-through">
                  Rs. {product.price.toFixed(2)} / {product.unit || 'per kg'}
                </span>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-3xl font-extrabold gradient-text">
                  Rs. {product.price.toFixed(2)}
                </span>
                <span className="text-sm text-gray-600 font-semibold">/ {product.unit || 'per kg'}</span>
              </div>
            )}
          </div>
        </div>

        <motion.button
          onClick={handleAddToCart}
          disabled={!isInStock}
          whileHover={isInStock ? { 
            scale: 1.03, 
            y: -2,
            transition: { duration: 0.15, ease: 'easeOut' }
          } : {}}
          whileTap={isInStock ? { 
            scale: 0.97,
            transition: { duration: 0.1 }
          } : {}}
          className={`w-full py-3 px-4 rounded-xl font-bold text-white ${
            isInStock
              ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {isInStock ? (
            <span className="flex items-center justify-center gap-2">
              <span>Add to Cart</span>
              <motion.span
                animate={{ x: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                🛒
              </motion.span>
            </span>
          ) : (
            'Out of Stock'
          )}
        </motion.button>
      </div>
    </motion.div>
    </>
  );
};

export default ProductCard;
