/**
 * Order Controller
 * Handles order creation and retrieval
 */

import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

/**
 * @route   POST /api/orders
 * @desc    Create new order
 * @access  Public (in real app, would be protected)
 */
export const createOrder = async (req, res) => {
  try {
    const { items, addressType, addressFields } = req.body;

    // Validation
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item',
      });
    }

    if (!addressType || !['delivery', 'pickup'].includes(addressType)) {
      return res.status(400).json({
        success: false,
        message: 'Address type must be either "delivery" or "pickup"',
      });
    }

    // Validate and ensure name is present
    if (!addressFields || !addressFields.name || addressFields.name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Customer name is required',
      });
    }

    // Validate delivery address if addressType is delivery
    if (addressType === 'delivery') {
      const { street, city, state, zipCode, phone } = addressFields || {};
      if (!street || !city || !state || !zipCode || !phone) {
        return res.status(400).json({
          success: false,
          message: 'Delivery address requires street, city, state, zipCode, and phone',
        });
      }
    }

    // Calculate subtotal and validate products
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      // Validate productId format
      if (!item.productId) {
        return res.status(400).json({
          success: false,
          message: 'Product ID is required for all items',
        });
      }

      // Check if productId is a valid MongoDB ObjectId
      if (!mongoose.Types.ObjectId.isValid(item.productId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid product ID format: ${item.productId}`,
        });
      }

      // Validate quantity
      if (!item.qty || item.qty < 1) {
        return res.status(400).json({
          success: false,
          message: 'Quantity must be at least 1 for all items',
        });
      }

      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product with ID ${item.productId} not found`,
        });
      }

      if (product.qtyAvailable < item.qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.qtyAvailable}, Requested: ${item.qty}`,
        });
      }

      const itemTotal = product.price * item.qty;
      subtotal += itemTotal;

      validatedItems.push({
        productId: product._id,
        qty: item.qty,
        price: product.price,
      });
    }

    // Calculate total (can add tax, shipping, etc. here)
    const total = subtotal;

    // Ensure addressFields has name and is properly structured
    // Since we've already validated name exists, we can safely use it
    // Build the addressFields object explicitly to ensure name is always included
    const finalAddressFields = {
      name: String(addressFields.name).trim(), // Explicitly convert to string and trim
    };
    
    // Include delivery fields if addressType is delivery
    if (addressType === 'delivery') {
      finalAddressFields.street = addressFields.street ? String(addressFields.street).trim() : '';
      finalAddressFields.city = addressFields.city ? String(addressFields.city).trim() : '';
      finalAddressFields.state = addressFields.state ? String(addressFields.state).trim() : '';
      finalAddressFields.zipCode = addressFields.zipCode ? String(addressFields.zipCode).trim() : '';
      finalAddressFields.phone = addressFields.phone ? String(addressFields.phone).trim() : '';
    }
    
    console.log('Final addressFields being saved:', JSON.stringify(finalAddressFields, null, 2));
    console.log('Name value:', finalAddressFields.name);
    console.log('Name type:', typeof finalAddressFields.name);

    // Create order
    const orderData = {
      items: validatedItems,
      subtotal,
      total,
      addressType,
      addressFields: finalAddressFields,
      paymentStatus: 'completed', // Mock payment - always successful
      orderStatus: 'pending', // New orders start as pending
    };
    
    console.log('Creating order with addressFields:', JSON.stringify(finalAddressFields, null, 2));

    // Add userId only if provided (for authenticated users)
    if (req.body.userId) {
      orderData.userId = req.body.userId;
    }

    const order = await Order.create(orderData);

    // Update product quantities (in real app, use transactions)
    for (const item of validatedItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { qtyAvailable: -item.qty },
      });
    }

    // Populate product details for response
    await order.populate('items.productId', 'name imageUrl');
    
    // Refresh order from database to ensure we have the latest data
    const savedOrder = await Order.findById(order._id).lean();
    console.log('Saved order from DB (lean):', JSON.stringify({
      id: savedOrder._id,
      addressFields: savedOrder.addressFields,
      name: savedOrder.addressFields?.name,
    }, null, 2));
    
    // Convert back to Mongoose document for population
    const populatedOrder = await Order.findById(order._id);
    await populatedOrder.populate('items.productId', 'name imageUrl');

    res.status(201).json({
      success: true,
      message: 'Order created successfully. Payment completed.',
      data: populatedOrder,
    });
  } catch (error) {
    console.error('Order creation error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        error: error.message,
      });
    }

    // Handle cast errors (invalid ObjectId)
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Invalid ID format: ${error.message}`,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/orders
 * @desc    Get all orders (admin only)
 * @access  Private/Admin
 */
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email')
      .populate('items.productId', 'name imageUrl')
      .sort({ createdAt: -1 });

    // Debug: Log first order's addressFields
    if (orders.length > 0) {
      console.log('First order from DB:', {
        id: orders[0]._id,
        addressFields: orders[0].addressFields,
        name: orders[0].addressFields?.name,
      });
    }

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/orders/pending/count
 * @desc    Get count of pending orders (admin only)
 * @access  Private/Admin
 */
export const getPendingOrdersCount = async (req, res) => {
  try {
    const count = await Order.countDocuments({ orderStatus: 'pending' });

    res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching pending orders count',
      error: error.message,
    });
  }
};

/**
 * @route   PUT /api/orders/:id/accept
 * @desc    Accept an order (admin only)
 * @access  Private/Admin
 */
export const acceptOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (order.orderStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Order is already ${order.orderStatus}`,
      });
    }

    order.orderStatus = 'accepted';
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order accepted successfully',
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error accepting order',
      error: error.message,
    });
  }
};

/**
 * @route   PUT /api/orders/:id/reject
 * @desc    Reject an order (admin only)
 * @access  Private/Admin
 */
export const rejectOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (order.orderStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Order is already ${order.orderStatus}`,
      });
    }

    order.orderStatus = 'rejected';
    await order.save();

    // Restore product quantities if order is rejected
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { qtyAvailable: item.qty },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order rejected successfully',
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error rejecting order',
      error: error.message,
    });
  }
};

/**
 * @route   PUT /api/orders/:id/complete
 * @desc    Mark accepted order as completed (admin only)
 * @access  Private/Admin
 */
export const completeOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (order.orderStatus !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only accepted orders can be marked as completed',
      });
    }

    order.orderStatus = 'completed';
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order marked as completed',
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error completing order',
      error: error.message,
    });
  }
};

/**
 * @route   DELETE /api/orders/:id
 * @desc    Delete an order (admin only)
 * @access  Private/Admin
 */
export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('=== DELETE ORDER REQUEST ===');
    console.log('Route hit: DELETE /api/orders/:id');
    console.log('Received ID:', id);
    console.log('ID Type:', typeof id, 'Length:', id?.length);
    console.log('Full request params:', req.params);
    console.log('Full request URL:', req.url);
    console.log('Request method:', req.method);
    console.log('Request path:', req.path);
    console.log('Request originalUrl:', req.originalUrl);

    // Validate ObjectId format using mongoose
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      console.log('❌ Invalid ObjectId format');
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format',
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      console.log('❌ Order not found in database');
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    console.log('✅ Order found, deleting...');

    // Restore product quantities before deleting (optional - you may want to keep this)
    // for (const item of order.items) {
    //   await Product.findByIdAndUpdate(item.productId, {
    //     $inc: { qtyAvailable: item.qty },
    //   });
    // }

    await Order.findByIdAndDelete(id);

    console.log('✅ Order deleted successfully');
    console.log('=== DELETE ORDER COMPLETE ===');

    res.status(200).json({
      success: true,
      message: 'Order deleted successfully',
    });
  } catch (error) {
    console.error('❌ Delete order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting order',
      error: error.message,
    });
  }
};

