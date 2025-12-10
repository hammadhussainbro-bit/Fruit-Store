/**
 * Admin Orders Page
 * Displays all orders for admin review
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getOrders, acceptOrder, rejectOrder, completeOrder } from '../api/orderApi';
import { usePendingOrders } from '../hooks/usePendingOrders';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const { refresh: refreshPendingCount } = usePendingOrders(true);

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/admin/login');
    }
  }, [navigate]);

  useEffect(() => {
    fetchOrders(true); // Show loading on initial load
    
    // Set up polling to refresh orders every 10 seconds (silent refresh)
    const interval = setInterval(() => {
      fetchOrders(false); // Silent refresh
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  // Re-filter when allOrders changes
  useEffect(() => {
    if (allOrders.length > 0) {
      filterOrders(allOrders, searchQuery, dateFilter);
    }
  }, [allOrders]);

  const fetchOrders = async (showLoading = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const response = await getOrders();
      const fetchedOrders = response.data || [];
      setAllOrders(fetchedOrders);
      filterOrders(fetchedOrders, searchQuery, dateFilter);
    } catch (error) {
      toast.error('Failed to load orders');
      console.error('Error fetching orders:', error);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  const filterOrders = (ordersToFilter, search, date) => {
    let filtered = [...ordersToFilter];

    // Search filter
    if (search.trim()) {
      const query = search.toLowerCase();
      filtered = filtered.filter(order => {
        const orderNumber = order._id.slice(-8).toLowerCase();
        const customerName = order.addressFields?.name?.toLowerCase() || '';
        const phone = order.addressFields?.phone?.toLowerCase() || '';
        
        return orderNumber.includes(query) || 
               customerName.includes(query) || 
               phone.includes(query);
      });
    }

    // Date filter
    if (date) {
      const filterDate = new Date(date);
      filterDate.setHours(0, 0, 0, 0);
      
      filtered = filtered.filter(order => {
        const orderDate = new Date(order.createdAt);
        orderDate.setHours(0, 0, 0, 0);
        return orderDate.getTime() === filterDate.getTime();
      });
    }

    setOrders(filtered);
  };

  const handleSearch = () => {
    filterOrders(allOrders, searchQuery, dateFilter);
  };

  const handleDateChange = (e) => {
    const date = e.target.value;
    setDateFilter(date);
    filterOrders(allOrders, searchQuery, date);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    if (!e.target.value.trim()) {
      filterOrders(allOrders, '', dateFilter);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const handleAccept = async (orderId) => {
    try {
      const response = await acceptOrder(orderId);
      if (response.success) {
        toast.success('Order accepted successfully');
        fetchOrders(false); // Silent refresh
        refreshPendingCount();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept order');
      console.error('Error accepting order:', error);
    }
  };

  const handleReject = async (orderId) => {
    if (!window.confirm('Are you sure you want to reject this order? Product quantities will be restored.')) {
      return;
    }

    try {
      const response = await rejectOrder(orderId);
      if (response.success) {
        toast.success('Order rejected successfully');
        fetchOrders(false); // Silent refresh
        refreshPendingCount();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject order');
      console.error('Error rejecting order:', error);
    }
  };

  const handleComplete = async (orderId) => {
    try {
      const response = await completeOrder(orderId);
      if (response.success) {
        toast.success('Order marked as completed');
        fetchOrders(false); // Silent refresh
        refreshPendingCount();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to complete order');
      console.error('Error completing order:', error);
    }
  };


  const getOrderStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
        return 'bg-blue-100 text-blue-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
        className="mb-8"
      >
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-4xl font-extrabold gradient-text">Order Management</h1>
            <p className="text-gray-600 mt-1 text-lg">View and manage all customer orders</p>
          </div>
          <button
            onClick={() => navigate('/admin/products')}
            className="btn-secondary"
            style={{ transition: 'transform 0.1s ease-out' }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.97)'}
            onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
          >
            Manage Products
          </button>
        </div>

        {/* Search and Filter */}
        <div className="card p-4 bg-gradient-to-br from-blue-50 to-purple-50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Search (Name/Phone/Order #)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Search orders..."
                  className="input-field flex-1"
                />
                <button
                  onClick={handleSearch}
                  className="btn-primary px-6"
                  style={{ transition: 'transform 0.1s ease-out' }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.97)'}
                  onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                >
                  🔍
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Filter by Date
              </label>
              <input
                type="date"
                value={dateFilter}
                onChange={handleDateChange}
                className="input-field"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setDateFilter('');
                  filterOrders(allOrders, '', '');
                }}
                className="btn-secondary w-full"
                style={{ transition: 'transform 0.1s ease-out' }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.97)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card p-12 text-center"
        >
          <p className="text-gray-500 text-lg">No orders found</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <AnimatePresence>
            {orders.map((order, index) => {
              const isPending = order.orderStatus === 'pending';
              return (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className={`card p-4 ${
                    isPending ? 'border-4 border-yellow-400 bg-gradient-to-br from-yellow-50 to-orange-50' : ''
                  }`}
                  style={{
                    transition: 'transform 0.1s ease-out, box-shadow 0.1s ease-out'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '';
                  }}
                >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-gray-800">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </h3>
                  <p className="text-sm font-bold text-orange-600 mt-1 flex items-center gap-1">
                    <span>👤</span>
                    <span>
                      {(() => {
                        const customerName = order.addressFields?.name;
                        return customerName && customerName.trim() ? customerName : 'Guest Customer';
                      })()}
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="text-right ml-4">
                  <div className="flex items-center gap-2 justify-end mb-1">
                    <span
                      className={`px-3 py-1 text-xs font-bold rounded-full shadow-lg ${getOrderStatusColor(
                        order.orderStatus || 'pending'
                      )}`}
                      style={isPending ? {
                        animation: 'pulse 2s infinite'
                      } : {}}
                    >
                      {(order.orderStatus || 'pending').toUpperCase()}
                      {isPending && ' ⚠️'}
                    </span>
                  </div>
                  <p className="text-xl font-extrabold gradient-text">
                    Rs. {order.total.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Order Items */}
              <div className="border-t pt-2 mb-2">
                <h4 className="text-xs font-semibold text-gray-700 mb-1">Items:</h4>
                <div className="space-y-1">
                  {order.items.slice(0, 3).map((item, index) => (
                    <div key={index} className="flex justify-between text-xs">
                      <span className="text-gray-600 truncate flex-1">
                        {item.productId?.name || 'Product'} x {item.qty}
                      </span>
                      <span className="text-gray-800 font-semibold ml-2">
                        Rs. {(item.price * item.qty).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <p className="text-xs text-gray-500">+{order.items.length - 3} more items</p>
                  )}
                </div>
              </div>

              {/* Delivery Info */}
              <div className="border-t pt-2 mb-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-gray-700">Type:</p>
                    <p className="text-xs text-gray-600 capitalize">{order.addressType}</p>
                  </div>
                  {order.addressType === 'delivery' && order.addressFields && (
                    <>
                      <div className="flex items-start gap-2">
                        <p className="text-xs font-semibold text-gray-700">Phone:</p>
                        <p className="text-xs text-gray-600">{order.addressFields.phone}</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <p className="text-xs font-semibold text-gray-700">Address:</p>
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {order.addressFields.street}, {order.addressFields.city}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              {order.orderStatus === 'pending' && (
                <div
                  className="border-t-2 border-orange-200 pt-2 flex gap-2 mt-2"
                >
                  <button
                    onClick={() => handleAccept(order._id)}
                    className="btn-primary flex-1 text-sm font-bold py-2"
                    style={{
                      transition: 'transform 0.1s ease-out'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                    onMouseDown={(e) => {
                      e.currentTarget.style.transform = 'scale(0.98)';
                    }}
                    onMouseUp={(e) => {
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                  >
                    ✅ Accept
                  </button>
                  <button
                    onClick={() => handleReject(order._id)}
                    className="btn-danger flex-1 text-sm font-bold py-2"
                    style={{
                      transition: 'transform 0.1s ease-out'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                    onMouseDown={(e) => {
                      e.currentTarget.style.transform = 'scale(0.98)';
                    }}
                    onMouseUp={(e) => {
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                  >
                    ❌ Reject
                  </button>
                </div>
              )}
              {order.orderStatus === 'accepted' && (
                <div
                  className="border-t-2 border-blue-200 pt-2 mt-2"
                >
                  <button
                    onClick={() => handleComplete(order._id)}
                    className="btn-primary w-full text-sm font-bold py-2"
                    style={{
                      transition: 'transform 0.1s ease-out'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                    onMouseDown={(e) => {
                      e.currentTarget.style.transform = 'scale(0.98)';
                    }}
                    onMouseUp={(e) => {
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                  >
                    ✓ Complete
                  </button>
                </div>
              )}
                </motion.div>
              );
            })}
            </AnimatePresence>
          </div>
        )}
    </div>
  );
};

export default AdminOrders;

