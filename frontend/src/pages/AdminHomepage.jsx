/**
 * Admin Homepage Management
 * Manage homepage slides, offers, and content
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getProducts } from '../api/productApi';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminHomepage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [featuredSearchQuery, setFeaturedSearchQuery] = useState('');
  const [showOnlySelected, setShowOnlySelected] = useState(false);
  const [homepageData, setHomepageData] = useState({
    heroGradient: {
      from: 'orange-400',
      via: 'yellow-300',
      to: 'green-400',
    },
    featuredProducts: [],
    offers: [
      {
        id: 1,
        title: '',
        description: '',
        discount: 0,
        active: false,
        applyTo: 'all', // 'all' or 'selected'
        selectedProducts: [],
      },
    ],
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchProducts();
    loadHomepageData();
  }, [navigate]);

  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      setProducts(response.data || []);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const loadHomepageData = () => {
    const saved = localStorage.getItem('homepageData');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure offers array exists and has proper structure
        if (parsed.offers && Array.isArray(parsed.offers) && parsed.offers.length > 0) {
          // Merge with default to ensure all fields exist
          const mergedData = {
            heroGradient: parsed.heroGradient || homepageData.heroGradient,
            featuredProducts: parsed.featuredProducts || [],
            offers: parsed.offers.map(offer => ({
              id: offer.id,
              title: offer.title || '',
              description: offer.description || '',
              discount: offer.discount || 0,
              active: offer.active === true, // Ensure boolean
              applyTo: offer.applyTo || 'all',
              selectedProducts: offer.selectedProducts || [],
            })),
          };
          setHomepageData(mergedData);
        } else {
          // If offers structure is invalid, keep default
          console.warn('Invalid offers structure in localStorage, using defaults');
        }
      } catch (error) {
        console.error('Error loading homepage data:', error);
      }
    }
  };

  const saveHomepageData = () => {
    localStorage.setItem('homepageData', JSON.stringify(homepageData));
    // Trigger a custom event to notify other components about the update
    window.dispatchEvent(new Event('homepageDataUpdated'));
  };

  const handleAddOffer = () => {
    const newOffer = {
      id: Date.now(),
      title: '',
      description: '',
      discount: 0,
      active: false,
      applyTo: 'all',
      selectedProducts: [],
    };
    setHomepageData({
      ...homepageData,
      offers: [...homepageData.offers, newOffer],
    });
  };

  const handleUpdateOffer = (id, field, value) => {
    const updatedData = {
      ...homepageData,
      offers: homepageData.offers.map((offer) =>
        offer.id === id ? { ...offer, [field]: value } : offer
      ),
    };
    setHomepageData(updatedData);
    // Auto-save on every update
    localStorage.setItem('homepageData', JSON.stringify(updatedData));
    window.dispatchEvent(new Event('homepageDataUpdated'));
  };

  const handleDiscountChange = (offerId, value) => {
    // Allow empty string for clearing, or parse as integer
    const numValue = value === '' ? 0 : parseInt(value, 10);
    if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
      handleUpdateOffer(offerId, 'discount', numValue);
    } else if (value === '') {
      // Allow empty string temporarily while user is typing
      handleUpdateOffer(offerId, 'discount', 0);
    }
  };

  const handleToggleProductInOffer = (offerId, productId) => {
    const updatedData = {
      ...homepageData,
      offers: homepageData.offers.map((offer) => {
        if (offer.id === offerId) {
          const isSelected = offer.selectedProducts?.includes(productId);
          return {
            ...offer,
            selectedProducts: isSelected
              ? offer.selectedProducts.filter((id) => id !== productId)
              : [...(offer.selectedProducts || []), productId],
          };
        }
        return offer;
      }),
    };
    setHomepageData(updatedData);
    // Auto-save on every update
    localStorage.setItem('homepageData', JSON.stringify(updatedData));
    window.dispatchEvent(new Event('homepageDataUpdated'));
  };

  const handleActivateOffer = (offerId) => {
    const offer = homepageData.offers.find((o) => o.id === offerId);
    if (!offer) return;

    if (!offer.title || offer.discount <= 0) {
      toast.error('Please fill in offer title and discount before activating');
      return;
    }

    if (offer.applyTo === 'selected' && (!offer.selectedProducts || offer.selectedProducts.length === 0)) {
      toast.error('Please select at least one product for the offer');
      return;
    }

    // Deactivate all other offers
    const updatedOffers = homepageData.offers.map((o) => ({
      ...o,
      active: o.id === offerId ? !o.active : false,
    }));

    const updatedData = {
      ...homepageData,
      offers: updatedOffers,
    };

    setHomepageData(updatedData);
    
    // Save to localStorage immediately
    localStorage.setItem('homepageData', JSON.stringify(updatedData));
    
    // Trigger event to notify other components
    window.dispatchEvent(new Event('homepageDataUpdated'));
    
    if (updatedOffers.find((o) => o.id === offerId)?.active) {
      toast.success('Offer activated successfully!');
    } else {
      toast.success('Offer deactivated');
    }
  };

  const handleRemoveOffer = (id) => {
    setHomepageData({
      ...homepageData,
      offers: homepageData.offers.filter((offer) => offer.id !== id),
    });
  };

  const handleToggleProduct = (productId) => {
    const isSelected = homepageData.featuredProducts.includes(productId);
    if (isSelected) {
      const updatedData = {
        ...homepageData,
        featuredProducts: homepageData.featuredProducts.filter((id) => id !== productId),
      };
      setHomepageData(updatedData);
      localStorage.setItem('homepageData', JSON.stringify(updatedData));
    } else {
      if (homepageData.featuredProducts.length >= 6) {
        toast.error('You can only select up to 6 featured products');
        return;
      }
      const updatedData = {
        ...homepageData,
        featuredProducts: [...homepageData.featuredProducts, productId],
      };
      setHomepageData(updatedData);
      localStorage.setItem('homepageData', JSON.stringify(updatedData));
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center mb-8"
      >
        <div>
          <h1 className="text-4xl font-extrabold gradient-text">Homepage Management</h1>
          <p className="text-gray-600 mt-1 text-lg">Customize your homepage content</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/admin/products')}
            className="btn-secondary"
            style={{ transition: 'transform 0.1s ease-out' }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            Manage Products
          </button>
          <button
            onClick={saveHomepageData}
            className="btn-primary"
            style={{ transition: 'transform 0.1s ease-out' }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            Save Changes
          </button>
        </div>
      </motion.div>

      {/* Hero Gradient Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 mb-6"
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Hero Section Gradient</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">From Color</label>
            <select
              value={homepageData.heroGradient.from}
              onChange={(e) =>
                setHomepageData({
                  ...homepageData,
                  heroGradient: { ...homepageData.heroGradient, from: e.target.value },
                })
              }
              className="input-field"
            >
              <option value="orange-400">Orange</option>
              <option value="red-400">Red</option>
              <option value="pink-400">Pink</option>
              <option value="yellow-400">Yellow</option>
              <option value="green-400">Green</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Via Color</label>
            <select
              value={homepageData.heroGradient.via}
              onChange={(e) =>
                setHomepageData({
                  ...homepageData,
                  heroGradient: { ...homepageData.heroGradient, via: e.target.value },
                })
              }
              className="input-field"
            >
              <option value="yellow-300">Yellow</option>
              <option value="orange-300">Orange</option>
              <option value="pink-300">Pink</option>
              <option value="green-300">Green</option>
              <option value="blue-300">Blue</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">To Color</label>
            <select
              value={homepageData.heroGradient.to}
              onChange={(e) =>
                setHomepageData({
                  ...homepageData,
                  heroGradient: { ...homepageData.heroGradient, to: e.target.value },
                })
              }
              className="input-field"
            >
              <option value="green-400">Green</option>
              <option value="orange-400">Orange</option>
              <option value="red-400">Red</option>
              <option value="yellow-400">Yellow</option>
              <option value="blue-400">Blue</option>
            </select>
          </div>
        </div>
        <div className="mt-4 p-4 rounded-lg bg-gray-100">
          <p className="text-sm text-gray-600 mb-2">Preview:</p>
          <div
            className="h-20 rounded-lg"
            style={{
              background: `linear-gradient(to bottom right, ${getColorValue(homepageData.heroGradient.from)}, ${getColorValue(homepageData.heroGradient.via)}, ${getColorValue(homepageData.heroGradient.to)})`,
            }}
          />
        </div>
      </motion.div>

      {/* Featured Products */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-6 mb-6"
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Featured Products (Slides)</h2>
        <p className="text-sm text-gray-600 mb-4">
          Select up to 6 products to feature in the homepage slider
        </p>
        
        {/* Search and Filter Controls */}
        <div className="mb-4 flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="🔍 Search products by name..."
              value={featuredSearchQuery}
              onChange={(e) => setFeaturedSearchQuery(e.target.value)}
              className="input-field w-full"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
            <input
              type="checkbox"
              checked={showOnlySelected}
              onChange={(e) => setShowOnlySelected(e.target.checked)}
              className="w-5 h-5 text-orange-600"
            />
            <span className="text-sm font-semibold text-gray-700">Show Only Selected</span>
          </label>
        </div>

        {/* Products Grid */}
        {(() => {
          // Filter products based on search and showOnlySelected
          let filteredProducts = products;
          
          // Apply search filter
          if (featuredSearchQuery.trim()) {
            filteredProducts = products.filter((product) =>
              product.name.toLowerCase().includes(featuredSearchQuery.toLowerCase())
            );
          }
          
          // Apply "show only selected" filter
          if (showOnlySelected) {
            filteredProducts = filteredProducts.filter((product) =>
              homepageData.featuredProducts.includes(product._id)
            );
          }
          
          // Limit to first 20 results for performance
          filteredProducts = filteredProducts.slice(0, 20);
          
          return filteredProducts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg font-semibold">No products found</p>
              <p className="text-sm mt-2">
                {featuredSearchQuery
                  ? 'Try a different search term'
                  : showOnlySelected
                  ? 'No products selected yet'
                  : 'No products available'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map((product) => {
                const isSelected = homepageData.featuredProducts.includes(product._id);
                return (
                  <motion.div
                    key={product._id}
                    onClick={() => handleToggleProduct(product._id)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50 shadow-lg'
                        : 'border-gray-200 bg-white hover:border-orange-300'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <img
                      src={product.imageUrl || 'https://via.placeholder.com/150?text=Fruit'}
                      alt={product.name}
                      className="w-full h-32 object-cover rounded-lg mb-2"
                      onError={(e) => {
                        const placeholder = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=22c55e&color=fff&size=128`;
                        if (e.target.src !== placeholder) {
                          e.target.src = placeholder;
                        }
                      }}
                    />
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Rs. {product.price.toFixed(2)}
                    </p>
                    {isSelected && (
                      <p className="text-xs text-orange-600 font-bold mt-1 flex items-center gap-1">
                        <span>✓</span>
                        <span>Selected</span>
                      </p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          );
        })()}
        
        <div className="mt-4 flex justify-between items-center">
          <p className="text-sm text-gray-500">
            Selected: <span className="font-bold text-orange-600">{homepageData.featuredProducts.length}</span> / 6
          </p>
          {homepageData.featuredProducts.length > 0 && (
            <button
              onClick={() => {
                setHomepageData({
                  ...homepageData,
                  featuredProducts: [],
                });
                localStorage.setItem('homepageData', JSON.stringify({
                  ...homepageData,
                  featuredProducts: [],
                }));
                toast.success('All featured products cleared');
              }}
              className="text-sm text-red-600 hover:text-red-800 font-semibold"
            >
              Clear All
            </button>
          )}
        </div>
      </motion.div>

      {/* Offers Management */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card p-6 mb-6"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Special Offers</h2>
          <button
            onClick={handleAddOffer}
            className="btn-primary"
            style={{ transition: 'transform 0.1s ease-out' }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            + Add Offer
          </button>
        </div>
        <div className="space-y-4">
          {homepageData.offers.map((offer) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-6 rounded-xl border-2 ${
                offer.active
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300'
                  : 'bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200'
              }`}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Offer Title *
                  </label>
                  <input
                    type="text"
                    value={offer.title}
                    onChange={(e) => handleUpdateOffer(offer.id, 'title', e.target.value)}
                    className="input-field"
                    placeholder="e.g., Summer Special"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Discount (%) *
                  </label>
                  <input
                    type="number"
                    value={offer.discount === 0 ? '' : offer.discount}
                    onChange={(e) => handleDiscountChange(offer.id, e.target.value)}
                    onBlur={(e) => {
                      // Ensure value is set to 0 if empty on blur
                      if (e.target.value === '') {
                        handleUpdateOffer(offer.id, 'discount', 0);
                      }
                    }}
                    className="input-field"
                    min="0"
                    max="100"
                    placeholder="e.g., 20"
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={offer.description}
                  onChange={(e) => handleUpdateOffer(offer.id, 'description', e.target.value)}
                  className="input-field"
                  rows="2"
                  placeholder="Offer description..."
                />
              </div>
              
              {/* Apply To Selection */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Apply Discount To
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={`applyTo-${offer.id}`}
                      value="all"
                      checked={offer.applyTo === 'all'}
                      onChange={(e) => handleUpdateOffer(offer.id, 'applyTo', e.target.value)}
                      className="w-5 h-5 text-orange-600"
                    />
                    <span className="text-sm font-semibold text-gray-700">All Products</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={`applyTo-${offer.id}`}
                      value="selected"
                      checked={offer.applyTo === 'selected'}
                      onChange={(e) => handleUpdateOffer(offer.id, 'applyTo', e.target.value)}
                      className="w-5 h-5 text-orange-600"
                    />
                    <span className="text-sm font-semibold text-gray-700">Selected Products</span>
                  </label>
                </div>
              </div>

              {/* Product Selection (if selected) */}
              {offer.applyTo === 'selected' && (
                <div className="mb-4 p-4 bg-white rounded-lg border-2 border-gray-200">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Select Products ({offer.selectedProducts?.length || 0} selected)
                  </label>
                  <div className="max-h-48 overflow-y-auto grid grid-cols-2 md:grid-cols-4 gap-2">
                    {products.slice(0, 20).map((product) => {
                      const isSelected = offer.selectedProducts?.includes(product._id);
                      return (
                        <label
                          key={product._id}
                          className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border-2 ${
                            isSelected
                              ? 'bg-orange-100 border-orange-400'
                              : 'bg-gray-50 border-gray-200 hover:border-orange-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleProductInOffer(offer.id, product._id)}
                            className="w-4 h-4 text-orange-600"
                          />
                          <span className="text-xs font-semibold text-gray-700 truncate">
                            {product.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleActivateOffer(offer.id)}
                    className={`${
                      offer.active ? 'btn-secondary' : 'btn-primary'
                    } text-sm py-2 px-6 font-bold`}
                    style={{ transition: 'transform 0.1s ease-out' }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    {offer.active ? 'Deactivate' : 'Activate Offer'}
                  </button>
                  {offer.active && (
                    <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-bold">
                      ✓ Activated
                    </span>
                  )}
                </div>
                {homepageData.offers.length > 1 && (
                  <button
                    onClick={() => handleRemoveOffer(offer.id)}
                    className="btn-danger text-sm py-2 px-4"
                    style={{ transition: 'transform 0.1s ease-out' }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    Remove
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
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

export default AdminHomepage;

