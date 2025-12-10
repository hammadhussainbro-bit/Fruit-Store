/**
 * Landing Page
 * Professional, artistic first impression page
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getProducts } from '../api/productApi';
import toast from 'react-hot-toast';

const Landing = () => {
  const navigate = useNavigate();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeOffer, setActiveOffer] = useState(null);
  const [homepageData, setHomepageData] = useState({
    heroGradient: {
      from: 'orange-400',
      via: 'yellow-300',
      to: 'green-400',
    },
    featuredProducts: [],
    offers: [],
  });

  useEffect(() => {
    const loadData = () => {
      const saved = localStorage.getItem('homepageData');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          setHomepageData(data);
          
          // Load active offer
          if (data.offers && Array.isArray(data.offers)) {
            const offer = data.offers.find((o) => o.active === true && o.discount > 0);
            if (offer) {
              setActiveOffer(offer);
            } else {
              setActiveOffer(null);
            }
          }
          
          return data;
        } catch (error) {
          console.error('Error loading homepage data:', error);
        }
      }
      return null;
    };

    const savedData = loadData();
    fetchFeaturedProducts(savedData);
    
    // Listen for homepage data updates
    const handleUpdate = () => {
      const saved = localStorage.getItem('homepageData');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          if (data.offers && Array.isArray(data.offers)) {
            const offer = data.offers.find((o) => o.active === true && o.discount > 0);
            setActiveOffer(offer || null);
          }
        } catch (error) {
          console.error('Error loading offers:', error);
        }
      }
    };
    
    window.addEventListener('homepageDataUpdated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    
    return () => {
      window.removeEventListener('homepageDataUpdated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const fetchFeaturedProducts = async (savedData = null) => {
    try {
      const response = await getProducts({ inStock: 'true' });
      const products = response.data || [];
      
      // Use saved featured products if available, otherwise random 6
      const dataToUse = savedData || homepageData;
      if (dataToUse?.featuredProducts && dataToUse.featuredProducts.length > 0) {
        const featured = products.filter(p => dataToUse.featuredProducts.includes(p._id));
        setFeaturedProducts(featured.slice(0, 6));
      } else {
        const shuffled = products.sort(() => 0.5 - Math.random());
        setFeaturedProducts(shuffled.slice(0, 6));
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  // Auto-rotate slides
  useEffect(() => {
    if (featuredProducts.length > 0) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % featuredProducts.length);
      }, 2000); // Changed to 2 seconds
      return () => clearInterval(interval);
    }
  }, [featuredProducts.length]);

  const whyChooseUs = [
    {
      icon: '🍎',
      title: 'Fresh Daily',
      description: 'We source the freshest fruits directly from local farms, ensuring peak ripeness and maximum flavor.',
    },
    {
      icon: '🚚',
      title: 'Fast Delivery',
      description: 'Get your favorite fruits delivered to your doorstep within 30-45 minutes. We prioritize speed!',
    },
    {
      icon: '💰',
      title: 'Best Prices',
      description: 'Competitive pricing with no hidden charges. Quality fruits at affordable prices guaranteed.',
    },
    {
      icon: '✅',
      title: 'Quality Guaranteed',
      description: '100% satisfaction guarantee. If you\'re not happy, we\'ll make it right or refund your money.',
    },
  ];

  return (
    <div className="min-h-screen overflow-hidden">
      {/* Hero Section */}
      <section 
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        style={{
          background: `linear-gradient(to bottom right, ${getColorValue(homepageData.heroGradient.from)}, ${getColorValue(homepageData.heroGradient.via)}, ${getColorValue(homepageData.heroGradient.to)})`,
        }}
      >
        {/* Animated Background Fruits */}
        {Array.from({ length: 20 }).map((_, i) => (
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
              duration: 20 + Math.random() * 20,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            {['🍎', '🍊', '🍌', '🍇', '🍓', '🍑', '🥭', '🍉'][Math.floor(Math.random() * 8)]}
          </motion.div>
        ))}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.h1
              className="text-6xl md:text-8xl font-extrabold gradient-text mb-6"
              animate={{
                backgroundPosition: ['0%', '100%', '0%'],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{
                backgroundSize: '200% auto',
              }}
            >
              Hammad Fruit Store
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl md:text-3xl text-gray-700 font-semibold mb-8"
            >
              Fresh Fruits, Delivered to Your Doorstep
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto"
            >
              Experience the finest selection of premium fruits, handpicked for quality and freshness.
              From tropical delights to seasonal favorites, we bring nature's best to you.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex justify-center"
            >
              <motion.button
                onClick={() => navigate('/')}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary text-xl font-bold py-4 px-12"
                style={{ transition: 'transform 0.1s ease-out' }}
              >
                🛒 Shop Now
              </motion.button>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-4xl"
          >
            ⬇️
          </motion.div>
        </motion.div>
      </section>

      {/* Featured Products Slider */}
      {featuredProducts.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl md:text-5xl font-extrabold gradient-text mb-4">
                Featured Products
              </h2>
              <p className="text-xl text-gray-600">
                Handpicked favorites from our collection
              </p>
            </motion.div>

            <div className="relative w-full">
              <div className="overflow-hidden rounded-3xl" style={{ width: '100%', position: 'relative' }}>
                <motion.div
                  className="flex"
                  style={{ 
                    width: `${featuredProducts.length * 100}%`,
                  }}
                  animate={{
                    x: `-${currentSlide * (100 / featuredProducts.length)}%`,
                  }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                >
                  {featuredProducts.map((product, index) => (
                    <div
                      key={product._id}
                      className="flex-shrink-0"
                      style={{ 
                        width: `${100 / featuredProducts.length}%`,
                        minWidth: `${100 / featuredProducts.length}%`,
                        padding: '0 1rem',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center min-h-[600px]">
                        {/* Product Image */}
                        <motion.div
                          initial={{ opacity: 0, x: -50 }}
                          animate={{ opacity: index === currentSlide ? 1 : 0.7, x: 0 }}
                          className="relative h-full flex items-center justify-center"
                        >
                          <div className={`w-full h-full max-h-[500px] bg-gradient-to-br ${getCategoryGradient(product.category)} rounded-3xl flex items-center justify-center overflow-hidden p-8 shadow-2xl`}>
                            <motion.img
                              src={product.imageUrl || 'https://via.placeholder.com/400x400?text=Fruit'}
                              alt={product.name}
                              className="w-full h-full object-contain"
                              style={{ maxWidth: '100%', maxHeight: '100%' }}
                              whileHover={{ scale: 1.05 }}
                              transition={{ duration: 0.3 }}
                            />
                          </div>
                        </motion.div>
                        
                        {/* Product Details */}
                        <motion.div
                          initial={{ opacity: 0, x: 50 }}
                          animate={{ opacity: index === currentSlide ? 1 : 0.7, x: 0 }}
                          className="space-y-6 h-full flex flex-col justify-center"
                        >
                          <div>
                            <h3 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-4">
                              {product.name}
                            </h3>
                            <p className="text-xl text-gray-600 leading-relaxed mb-6">
                              {product.description || 'Fresh and delicious, handpicked for quality. Experience the finest selection of premium fruits, carefully selected for their exceptional taste and nutritional value.'}
                            </p>
                          </div>
                          
                          <div className="space-y-4">
                            <div className="flex items-center gap-4 flex-wrap">
                              {(() => {
                                const hasDiscount = activeOffer && activeOffer.discount > 0 && 
                                  (activeOffer.applyTo === 'all' || (activeOffer.selectedProducts && activeOffer.selectedProducts.includes(product._id)));
                                const discountedPrice = hasDiscount 
                                  ? product.price * (1 - activeOffer.discount / 100)
                                  : product.price;
                                
                                return hasDiscount ? (
                                  <div className="flex flex-col items-start gap-2">
                                    <div className="flex items-center gap-3 flex-wrap">
                                      <div className="flex items-center gap-2">
                                        <span className="text-4xl md:text-5xl font-extrabold gradient-text">
                                          Rs. {discountedPrice.toFixed(2)}
                                        </span>
                                        <span className="text-lg text-gray-600 font-semibold">/ {product.unit || 'per kg'}</span>
                                      </div>
                                      <span className="px-3 py-1 rounded-full text-sm font-extrabold bg-gradient-to-r from-red-500 to-pink-500 text-white">
                                        -{activeOffer.discount}%
                                      </span>
                                    </div>
                                    <span className="text-2xl md:text-3xl text-gray-400 line-through">
                                      Rs. {product.price.toFixed(2)} / {product.unit || 'per kg'}
                                    </span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className="text-4xl font-extrabold gradient-text">
                                      Rs. {product.price.toFixed(2)}
                                    </span>
                                    <span className="text-lg text-gray-600 font-semibold">/ {product.unit || 'per kg'}</span>
                                  </div>
                                );
                              })()}
                              <span className={`px-4 py-2 rounded-full font-bold text-sm ${
                                product.qtyAvailable > 0
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {product.qtyAvailable > 0 ? `✓ ${product.qtyAvailable} in stock` : 'Out of Stock'}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <span className="capitalize font-semibold">Category:</span>
                              <span className="px-3 py-1 bg-gray-100 rounded-full">
                                {product.category || 'Other'}
                              </span>
                            </div>
                          </div>
                          
                          <motion.button
                            onClick={() => navigate('/')}
                            disabled={product.qtyAvailable === 0}
                            whileHover={product.qtyAvailable > 0 ? { scale: 1.05 } : {}}
                            whileTap={product.qtyAvailable > 0 ? { scale: 0.95 } : {}}
                            className={`text-lg font-bold py-4 px-10 rounded-full w-fit ${
                              product.qtyAvailable > 0
                                ? 'btn-primary'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                            style={{ transition: 'transform 0.1s ease-out' }}
                          >
                            {product.qtyAvailable > 0 ? '🛒 Add to Cart' : 'Out of Stock'}
                          </motion.button>
                        </motion.div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Slide Indicators */}
              <div className="flex justify-center gap-2 mt-8">
                {featuredProducts.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`h-3 rounded-full transition-all duration-300 ${
                      index === currentSlide
                        ? 'w-8 bg-orange-500'
                        : 'w-3 bg-gray-300'
                    }`}
                    style={{ transition: 'all 0.1s ease-out' }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-20 bg-gradient-to-br from-green-50 to-yellow-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-extrabold gradient-text mb-4">
              Why Choose Us?
            </h2>
            <p className="text-xl text-gray-600">
              We're committed to bringing you the best fruit shopping experience
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyChooseUs.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card p-6 text-center"
                style={{
                  transition: 'transform 0.1s ease-out, box-shadow 0.1s ease-out'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '';
                }}
              >
                <motion.div
                  className="text-6xl mb-4"
                  whileHover={{ rotate: 360, scale: 1.2 }}
                  transition={{ duration: 0.5 }}
                >
                  {item.icon}
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-extrabold gradient-text mb-6">
                About Hammad Fruit Store
              </h2>
              <div className="space-y-4 text-lg text-gray-700">
                <p>
                  Founded in 2020, Hammad Fruit Store has been serving the community with the
                  freshest and finest selection of fruits. What started as a small local business
                  has grown into a trusted name for quality produce.
                </p>
                <p>
                  Our mission is simple: to bring you the best fruits nature has to offer, delivered
                  fresh to your doorstep. We work directly with local farmers and trusted suppliers
                  to ensure every fruit meets our high standards of quality and freshness.
                </p>
                <p>
                  With over 50+ varieties of fruits, from exotic tropical delights to seasonal
                  favorites, we're your one-stop shop for all your fruit needs. Our commitment to
                  quality, customer satisfaction, and sustainable practices sets us apart.
                </p>
              </div>
              <motion.div
                className="mt-8 grid grid-cols-3 gap-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
              >
                <div className="text-center">
                  <div className="text-4xl font-extrabold gradient-text">50+</div>
                  <div className="text-sm text-gray-600 mt-1">Fruit Varieties</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-extrabold gradient-text">10K+</div>
                  <div className="text-sm text-gray-600 mt-1">Happy Customers</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-extrabold gradient-text">4.9★</div>
                  <div className="text-sm text-gray-600 mt-1">Average Rating</div>
                </div>
              </motion.div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="grid grid-cols-2 gap-4">
                {['🍎', '🍊', '🍌', '🍇'].map((fruit, i) => (
                  <motion.div
                    key={i}
                    className="aspect-square bg-gradient-to-br from-orange-200 to-yellow-200 rounded-3xl flex items-center justify-center text-8xl"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.2 }}
                  >
                    {fruit}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-orange-500 to-red-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
              Ready to Start Shopping?
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Browse our extensive collection of fresh fruits and have them delivered to your door
            </p>
            <motion.button
              onClick={() => navigate('/')}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white text-orange-600 text-xl font-bold py-4 px-12 rounded-full shadow-2xl"
              style={{ transition: 'transform 0.1s ease-out' }}
            >
              Explore Catalogue →
            </motion.button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

// Helper function for category gradients
const getCategoryGradient = (category) => {
  const gradients = {
    citrus: 'from-yellow-400 to-orange-400',
    berry: 'from-pink-400 to-red-400',
    tropical: 'from-green-400 to-yellow-400',
    stone: 'from-orange-300 to-pink-300',
    pome: 'from-red-300 to-orange-300',
    other: 'from-purple-300 to-pink-300',
  };
  return gradients[category] || gradients.other;
};

// Helper function to convert Tailwind color classes to hex values
const getColorValue = (colorClass) => {
  const colorMap = {
    'orange-400': '#fb923c',
    'orange-300': '#fdba74',
    'yellow-400': '#facc15',
    'yellow-300': '#fde047',
    'green-400': '#4ade80',
    'green-300': '#86efac',
    'red-400': '#f87171',
    'red-300': '#fca5a5',
    'pink-400': '#f472b6',
    'pink-300': '#f9a8d4',
    'blue-400': '#60a5fa',
    'blue-300': '#93c5fd',
  };
  return colorMap[colorClass] || '#fb923c';
};

export default Landing;

