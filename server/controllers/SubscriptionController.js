import Razorpay from 'razorpay';
import crypto from 'crypto';
import User from '../models/User.js';
import AdminUser from '../models/AdminUser.js';

// Initialize admin config with default plans
const initializeAdminConfig = async () => {
  let adminConfig = await AdminUser.findOne();
  
  
  
  return adminConfig;
};

// Get subscription plans
export const getSubscriptionPlans = async (req, res) => {
  try {
    const adminConfig = await initializeAdminConfig();
    
    res.status(200).json({
      success: true,
      plans: adminConfig.subscriptionPlans,
      message: 'Subscription plans retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching subscription plans:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subscription plans',
      error: error.message
    });
  }
};

// Create Razorpay order
export const createSubscriptionOrder = async (req, res) => {
  try {
    const { planId, userId } = req.body;
    
    if (!planId || !userId) {
      return res.status(400).json({
        success: false,
        message: 'Plan ID and User ID are required'
      });
    }
    
    // Get admin config and Razorpay credentials
    const adminConfig = await initializeAdminConfig();
    
    // Find the selected plan
    const selectedPlan = adminConfig.subscriptionPlans.find(plan => plan._id.toString() === planId);
    if (!selectedPlan) {
      return res.status(404).json({
        success: false,
        message: 'Selected plan not found'
      });
    }
    
    // Get user details
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Initialize Razorpay (key_secret is NOT sent to frontend)
    const razorpay = new Razorpay({
      key_id: adminConfig.razorpayKeyId,
      key_secret: adminConfig.razorpayKeySecret,
    });
    
    // Create order
    const shortUserId = userId.toString().slice(-8); // last 8 chars for uniqueness
    const shortTimestamp = Date.now().toString().slice(-8); // last 8 digits
    const options = {
      amount: selectedPlan.price * 100, // Amount in paise
      currency: 'INR',
      receipt: `sub_${shortUserId}_${shortTimestamp}`, // <= 40 chars
      notes: {
        userId: userId,
        planId: planId,
        planName: selectedPlan.name,
        planDuration: selectedPlan.duration
      }
    };
    
    const order = await razorpay.orders.create(options);
    
    res.status(200).json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt
      },
      plan: selectedPlan,
      razorpayKeyId: adminConfig.razorpayKeyId, // Only public key is sent
      user: {
        name: user.name,
        email: user.email
      }
    });
    
  } catch (error) {
    console.error('Error creating subscription order:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating subscription order',
      error: error.message
    });
  }
};

// Verify payment and update user subscription
export const verifySubscriptionPayment = async (req, res) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      userId,
      planId
    } = req.body;
    
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !userId || !planId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment verification parameters'
      });
    }
    
    // Get admin config for Razorpay secret
    const adminConfig = await initializeAdminConfig();
    
    // Verify signature using key_secret (backend only)
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", adminConfig.razorpayKeySecret)
      .update(body.toString())
      .digest("hex");
    
    const isAuthentic = expectedSignature === razorpay_signature;
    
    if (!isAuthentic) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed - Invalid signature'
      });
    }
    
    // Find the selected plan
    const selectedPlan = adminConfig.subscriptionPlans.find(plan => plan._id.toString() === planId);
    if (!selectedPlan) {
      return res.status(404).json({
        success: false,
        message: 'Selected plan not found'
      });
    }
    
    // Update user subscription
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Calculate subscription dates from payment date
    const paymentDate = new Date();
    const startDate = new Date(paymentDate);
    const endDate = new Date(paymentDate);
    endDate.setMonth(endDate.getMonth() + selectedPlan.duration);
    
    // Add payment to history
    const paymentRecord = {
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      amount: selectedPlan.price,
      currency: 'INR',
      status: 'completed',
      planDuration: selectedPlan.duration,
      paymentDate: paymentDate,
      razorpaySignature: razorpay_signature
    };
    
    // Update user subscription details
    user.isActive = true;
    user.subscriptionPlan = {
      planId: selectedPlan._id.toString(),
      planName: selectedPlan.name,
      duration: selectedPlan.duration,
      price: selectedPlan.price
    };
    user.subscriptionStartDate = startDate;
    user.subscriptionEndDate = endDate;
    user.paymentHistory.push(paymentRecord);
    user.updatedAt = new Date();
    
    await user.save();
    
    console.log('Subscription activated:', {
      userId: user._id,
      plan: selectedPlan.name,
      startDate: startDate,
      endDate: endDate,
      paymentId: razorpay_payment_id
    });
    
    res.status(200).json({
      success: true,
      message: 'Payment verified and subscription activated successfully',
      subscription: {
        plan: user.subscriptionPlan,
        startDate: user.subscriptionStartDate,
        endDate: user.subscriptionEndDate,
        isActive: user.isActive
      }
    });
    
  } catch (error) {
    console.error('Error verifying subscription payment:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
      error: error.message
    });
  }
};

// Check user subscription status
export const checkSubscriptionStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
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
    
    res.status(200).json({
      success: true,
      subscriptionStatus: {
        isActive: isActiveSubscription,
        isExpired: isExpired,
        plan: user.subscriptionPlan,
        startDate: user.subscriptionStartDate,
        endDate: user.subscriptionEndDate,
        daysRemaining: user.subscriptionEndDate ? 
          Math.max(0, Math.ceil((user.subscriptionEndDate - currentDate) / (1000 * 60 * 60 * 24))) : 0
      }
    });
    
  } catch (error) {
    console.error('Error checking subscription status:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking subscription status',
      error: error.message
    });
  }
};

// Get user payment history
export const getPaymentHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId).select('paymentHistory');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      paymentHistory: user.paymentHistory.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))
    });
    
  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment history',
      error: error.message
    });
  }
};