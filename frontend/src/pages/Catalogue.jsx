/**
 * Catalogue Page
 * Displays all products with search and filter functionality
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getProducts } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Catalogue = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [inStock, setInStock] = useState('');

  const categories = ['citrus', 'berry', 'tropical', 'stone', 'pome', 'other'];

  useEffect(() => {
    fetchProducts();
  }, [search, category, inStock]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (inStock) params.inStock = inStock;

      const response = await getProducts(params);
      setProducts(response.data || []);
    } catch (error) {
      toast.error('Failed to load products');
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      {/* Animated background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-5">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-8xl"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            animate={{
              y: [null, Math.random() * window.innerHeight],
              rotate: [0, 360],
            }}
            transition={{
              duration: 20 + Math.random() * 20,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            {['🍎', '🍊', '🍌', '🍇', '🍓'][Math.floor(Math.random() * 5)]}
          </motion.div>
        ))}
      </div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 relative z-10"
      >
        <motion.h1
          className="text-5xl font-extrabold gradient-text mb-4"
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
          Fresh Fruits Catalogue
        </motion.h1>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex flex-col md:flex-row gap-4 relative z-10"
        >
          {/* Search Input */}
          <motion.div
            className="flex-1"
            whileFocus={{ scale: 1.02 }}
          >
            <input
              type="text"
              placeholder="🔍 Search fruits..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
            />
          </motion.div>

          {/* Category Filter */}
          <motion.select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field md:w-48"
            whileFocus={{ scale: 1.02 }}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </motion.select>

          {/* Stock Filter */}
          <motion.select
            value={inStock}
            onChange={(e) => setInStock(e.target.value)}
            className="input-field md:w-48"
            whileFocus={{ scale: 1.02 }}
          >
            <option value="">All Products</option>
            <option value="true">In Stock Only</option>
          </motion.select>
        </motion.div>
      </motion.div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 relative z-10"
        >
          <motion.p
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-gray-500 text-lg"
          >
            No products found
          </motion.p>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative z-10"
        >
          {products.map((product, index) => (
            <ProductCard key={product._id} product={product} index={index} />
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default Catalogue;

