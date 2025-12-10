/**
 * Authentication Routes
 * Defines endpoints for user authentication
 */

import express from 'express';
import { login } from '../controllers/authController.js';

const router = express.Router();

/**
 * @route   POST /api/auth/login
 * @desc    Login admin user
 * @access  Public
 */
router.post('/login', login);

export default router;

