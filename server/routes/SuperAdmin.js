import express from 'express';
import {
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  getSettings,
  updateSettings,
  getAllPayments
} from '../controllers/SuperAdminController.js';
import { verifyToken } from '../Middleware/AuthMiddleware.js';

const router = express.Router();

// Middleware to verify super admin role
const verifySuperAdmin = (req, res, next) => {
  if (req.userRole !== 'superadmin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Access denied. Super admin privileges required.' 
    });
  }
  next();
};

// Apply token verification and super admin check to all routes
router.use(verifyToken);
router.use(verifySuperAdmin);

// Dashboard routes
router.get('/dashboard/stats', getDashboardStats);

// User management routes
router.get('/users', getAllUsers);
router.put('/users/:userId/status', updateUserStatus);
router.delete('/users/:userId', deleteUser);

// Payment routes
router.get('/payments', getAllPayments);

// Settings routes
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

export default router;