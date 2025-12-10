/**
 * Order Routes
 * Defines endpoints for order operations
 */

import express from 'express';
import {
  createOrder,
  getOrders,
  getPendingOrdersCount,
  acceptOrder,
  rejectOrder,
  completeOrder,
  deleteOrder,
} from '../controllers/orderController.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   POST /api/orders
 * @desc    Create new order
 * @access  Public (for demo purposes)
 */
router.post('/', createOrder);

/**
 * @route   GET /api/orders
 * @desc    Get all orders
 * @access  Private/Admin
 */
router.get('/', authenticate, isAdmin, getOrders);

/**
 * @route   GET /api/orders/pending/count
 * @desc    Get count of pending orders
 * @access  Private/Admin
 */
router.get('/pending/count', authenticate, isAdmin, getPendingOrdersCount);

/**
 * @route   DELETE /api/orders/:id
 * @desc    Delete an order
 * @access  Private/Admin
 * NOTE: Must be placed before /:id/accept, /:id/reject, /:id/complete routes
 */
router.delete('/:id', (req, res, next) => {
  console.log('🎯 DELETE /:id route matched! ID:', req.params.id, 'Path:', req.path);
  next();
}, authenticate, (req, res, next) => {
  console.log('✅ Authentication passed for DELETE');
  next();
}, isAdmin, (req, res, next) => {
  console.log('✅ Admin check passed for DELETE');
  next();
}, deleteOrder);

/**
 * @route   PUT /api/orders/:id/accept
 * @desc    Accept an order
 * @access  Private/Admin
 */
router.put('/:id/accept', authenticate, isAdmin, acceptOrder);

/**
 * @route   PUT /api/orders/:id/reject
 * @desc    Reject an order
 * @access  Private/Admin
 */
router.put('/:id/reject', authenticate, isAdmin, rejectOrder);

/**
 * @route   PUT /api/orders/:id/complete
 * @desc    Mark order as completed
 * @access  Private/Admin
 */
router.put('/:id/complete', authenticate, isAdmin, completeOrder);

export default router;

