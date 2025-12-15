import express from 'express';
import {
  getSubscriptionPlans,
  createSubscriptionOrder,
  verifySubscriptionPayment,
  checkSubscriptionStatus,
  getPaymentHistory
} from '../controllers/SubscriptionController.js';
import { verifyToken } from '../Middleware/AuthMiddleware.js';

const router = express.Router();

// Get all subscription plans (public route)
router.get('/plans', getSubscriptionPlans);

// Check subscription status for a user
router.get('/status/:userId', verifyToken, checkSubscriptionStatus);

// Get payment history for a user
router.get('/payment-history/:userId', verifyToken, getPaymentHistory);

// Create subscription order
router.post('/create-order', verifyToken, createSubscriptionOrder);

// Verify payment and activate subscription
router.post('/verify-payment', verifyToken, verifySubscriptionPayment);

export default router;