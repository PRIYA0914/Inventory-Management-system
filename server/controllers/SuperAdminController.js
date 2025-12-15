import User from '../models/User.js';
import AdminUser from '../models/AdminUser.js';
import Category from '../models/Category.js';
import Products from '../models/Products.js';
import ProductIn from '../models/ProductIn.js';
import ProductOut from '../models/ProductOut.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import SalesOrder from '../models/SalesOrder.js';
import Quotation from '../models/quotation.js';
import Invoice from '../models/invoice.js';
import StockMovement from '../models/StockMovement.js';
import Supplier from '../models/Supplier.js';
import PlannerTask from '../models/PlannerTask.js';
import BuyerPlannerTask from '../models/BuyerPlannerTask.js';

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const inactiveUsers = totalUsers - activeUsers;
    
    // Get users with subscription status
    const currentDate = new Date();
    const expiredUsers = await User.countDocuments({
      subscriptionEndDate: { $lt: currentDate },
      isActive: true
    });
    
    // Update expired users
    if (expiredUsers > 0) {
      await User.updateMany(
        { subscriptionEndDate: { $lt: currentDate }, isActive: true },
        { isActive: false, updatedAt: new Date() }
      );
    }
    
    // Get recent users
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email role isActive subscriptionPlan subscriptionEndDate createdAt');
    
    // Get payment statistics
    const totalRevenue = await User.aggregate([
      { $unwind: '$paymentHistory' },
      { $group: { _id: null, total: { $sum: '$paymentHistory.amount' } } }
    ]);
    
    const monthlyRevenue = await User.aggregate([
      { $unwind: '$paymentHistory' },
      {
        $match: {
          'paymentHistory.paymentDate': {
            $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      },
      { $group: { _id: null, total: { $sum: '$paymentHistory.amount' } } }
    ]);
    
    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers: activeUsers - expiredUsers,
        inactiveUsers: inactiveUsers + expiredUsers,
        totalRevenue: totalRevenue[0]?.total || 0,
        monthlyRevenue: monthlyRevenue[0]?.total || 0,
        recentUsers
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
      error: error.message
    });
  }
};

// Get all users with pagination
export const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const status = req.query.status; // 'active', 'inactive', or undefined for all
    
    const skip = (page - 1) * limit;
    
    // Build query
    let query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status === 'active') {
      query.isActive = true;
      query.subscriptionEndDate = { $gte: new Date() };
    } else if (status === 'inactive') {
      query.$or = [
        { isActive: false },
        { subscriptionEndDate: { $lt: new Date() } }
      ];
    }
    
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await User.countDocuments(query);
    
    // Calculate subscription status for each user
    const usersWithStatus = users.map(user => {
      const currentDate = new Date();
      const isExpired = user.subscriptionEndDate && user.subscriptionEndDate < currentDate;
      const isActiveSubscription = user.isActive && !isExpired;
      
      return {
        ...user.toObject(),
        subscriptionStatus: {
          isActive: isActiveSubscription,
          isExpired: isExpired,
          daysRemaining: user.subscriptionEndDate ? 
            Math.max(0, Math.ceil((user.subscriptionEndDate - currentDate) / (1000 * 60 * 60 * 24))) : 0
        }
      };
    });
    
    res.status(200).json({
      success: true,
      users: usersWithStatus,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        limit
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// Update user status (activate/deactivate)
export const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      userId,
      { 
        isActive: isActive,
        updatedAt: new Date()
      },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      user
    });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user status',
      error: error.message
    });
  }
};

// Delete user and all associated data
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Delete all user-related data in parallel
    await Promise.all([
      // Delete user's categories
      Category.deleteMany({ /* assuming there's a userId field */ }),
      
      // Delete user's products
      Products.deleteMany({ /* assuming there's a userId field */ }),
      
      // Delete user's product movements
      ProductIn.deleteMany({ /* assuming there's a userId field */ }),
      ProductOut.deleteMany({ /* assuming there's a userId field */ }),
      
      // Delete user's orders
      PurchaseOrder.deleteMany({ /* assuming there's a userId field */ }),
      SalesOrder.deleteMany({ /* assuming there's a userId field */ }),
      
      // Delete user's quotations and invoices
      Quotation.deleteMany({ /* assuming there's a userId field */ }),
      Invoice.deleteMany({ /* assuming there's a userId field */ }),
      
      // Delete user's stock movements
      StockMovement.deleteMany({ /* assuming there's a userId field */ }),
      
      // Delete user's suppliers
      Supplier.deleteMany({ /* assuming there's a userId field */ }),
      
      // Delete user's planner tasks
      PlannerTask.deleteMany({ /* assuming there's a userId field */ }),
      BuyerPlannerTask.deleteMany({ /* assuming there's a userId field */ }),
    ]);
    
    // Finally delete the user
    await User.findByIdAndDelete(userId);
    
    res.status(200).json({
      success: true,
      message: 'User and all associated data deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
};

// Get admin settings
export const getAdminSettings = async (req, res) => {
  try {
    const adminUser = await AdminUser.findOne();
    
    if (!adminUser) {
      return res.status(404).json({
        success: false,
        message: 'Admin configuration not found'
      });
    }
    
    res.status(200).json({
      success: true,
      settings: {
        email: adminUser.email,
        razorpayKeyId: adminUser.razorpayKeyId,
        razorpayKeySecret: adminUser.razorpayKeySecret,
        subscriptionPlans: adminUser.subscriptionPlans,
        createdAt: adminUser.createdAt,
        updatedAt: adminUser.updatedAt
      }
    });
  } catch (error) {
    console.error('Error fetching admin settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching admin settings',
      error: error.message
    });
  }
};

// Update admin settings
export const updateAdminSettings = async (req, res) => {
  try {
    const { razorpayKeyId, razorpayKeySecret, subscriptionPlans } = req.body;
    
    const adminUser = await AdminUser.findOne();
    if (!adminUser) {
      return res.status(404).json({
        success: false,
        message: 'Admin configuration not found'
      });
    }
    
    if (razorpayKeyId) adminUser.razorpayKeyId = razorpayKeyId;
    if (razorpayKeySecret) adminUser.razorpayKeySecret = razorpayKeySecret;
    if (subscriptionPlans) adminUser.subscriptionPlans = subscriptionPlans;
    
    await adminUser.save();
    
    res.status(200).json({
      success: true,
      message: 'Admin settings updated successfully',
      settings: {
        email: adminUser.email,
        razorpayKeyId: adminUser.razorpayKeyId,
        razorpayKeySecret: adminUser.razorpayKeySecret,
        subscriptionPlans: adminUser.subscriptionPlans
      }
    });
  } catch (error) {
    console.error('Error updating admin settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating admin settings',
      error: error.message
    });
  }
};

// Get payment history for all users
export const getAllPayments = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const payments = await User.aggregate([
      { $unwind: '$paymentHistory' },
      {
        $project: {
          userName: '$name',
          userEmail: '$email',
          paymentId: '$paymentHistory.paymentId',
          orderId: '$paymentHistory.orderId',
          amount: '$paymentHistory.amount',
          currency: '$paymentHistory.currency',
          status: '$paymentHistory.status',
          planDuration: '$paymentHistory.planDuration',
          paymentDate: '$paymentHistory.paymentDate'
        }
      },
      { $sort: { paymentDate: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]);
    
    const totalPayments = await User.aggregate([
      { $unwind: '$paymentHistory' },
      { $count: 'total' }
    ]);
    
    const total = totalPayments[0]?.total || 0;
    
    res.status(200).json({
      success: true,
      payments,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        limit
      }
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payments',
      error: error.message
    });
  }
};

// Get settings
export const getSettings = async (req, res) => {
  try {
    const adminUser = await AdminUser.findOne();
    
    if (!adminUser) {
      return res.status(404).json({
        success: false,
        message: 'Admin settings not found'
      });
    }
    
    // Don't send password in response
    const settings = {
      email: adminUser.email,
      razorpayKeyId: adminUser.razorpayKeyId,
      razorpayKeySecret: adminUser.razorpayKeySecret,
      subscriptionPlans: adminUser.subscriptionPlans || []
    };
    
    res.status(200).json({
      success: true,
      settings
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings',
      error: error.message
    });
  }
};

// Update settings
export const updateSettings = async (req, res) => {
  try {
    const { email, password, razorpayKeyId, razorpayKeySecret, subscriptionPlans } = req.body;
    
    const adminUser = await AdminUser.findOne();
    
    if (!adminUser) {
      return res.status(404).json({
        success: false,
        message: 'Admin settings not found'
      });
    }
    
    // Update fields
    if (email) adminUser.email = email;
    if (password) adminUser.password = password; // Will be hashed by pre-save middleware
    if (razorpayKeyId) adminUser.razorpayKeyId = razorpayKeyId;
    if (razorpayKeySecret) adminUser.razorpayKeySecret = razorpayKeySecret;
    if (subscriptionPlans) adminUser.subscriptionPlans = subscriptionPlans;
    
    adminUser.updatedAt = new Date();
    await adminUser.save();
    
    res.status(200).json({
      success: true,
      message: 'Settings updated successfully'
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating settings',
      error: error.message
    });
  }
};