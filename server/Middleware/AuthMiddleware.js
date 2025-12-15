import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Basic token verification (used for subscription routes)
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Enhanced middleware with subscription validation
export const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    
    // Skip subscription check for admin users
    if (decoded.role === 'admin') {
      return next();
    }
    
    // Check subscription status for non-admin users
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    const currentDate = new Date();
    const isExpired = user.subscriptionEndDate && user.subscriptionEndDate < currentDate;
    const isActiveSubscription = user.isActive && !isExpired;
    
    // Update user status if subscription expired
    if (user.isActive && isExpired) {
      user.isActive = false;
      user.updatedAt = new Date();
      await user.save();
    }
    
    // Block access if subscription is not active (except for subscription-related routes)
    if (!isActiveSubscription && !req.path.includes('/subscription')) {
      return res.status(403).json({ 
        message: 'Active subscription required',
        requiresSubscription: true,
        subscriptionStatus: {
          isActive: false,
          isExpired: isExpired,
          endDate: user.subscriptionEndDate
        }
      });
    }
    
    req.user = user; // Attach full user object to request
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export default authMiddleware;