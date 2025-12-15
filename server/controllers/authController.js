import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AdminUser from '../models/AdminUser.js';

export const register = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    if (!name || !email || !password || !address || !role) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already exists.' });
    }
    const hashedPassword = await bcryptjs.hash(password, 10);
    const user = new User({
      name,
      email,
      password: hashedPassword,
      address,
      role,
    });
    await user.save();
    res.status(201).json({ message: 'User registered successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }
    console.log('Login attempt:', email, password);
    
    // First check if it's a super admin
    const adminUser = await AdminUser.findOne({ email });
    if (adminUser) {
      const isMatch = await bcryptjs.compare(password, adminUser.password);
      if (isMatch) {
        const token = jwt.sign(
          { userId: adminUser._id, role: 'superadmin' },
          process.env.JWT_SECRET,
          { expiresIn: '1d' }
        );
        
        return res.status(200).json({
          message: 'Super admin login successful',
          token,
          user: {
            id: adminUser._id,
            name: 'Super Admin',
            email: adminUser.email,
            role: 'superadmin'
          }
        });
      }
    }
    
    // If not super admin, check regular users
    const user = await User.findOne({ email });
    console.log('User found:', user);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const isMatch = await bcryptjs.compare(password, user.password);
    console.log('Password match:', isMatch);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check subscription status
    const currentDate = new Date();
    const isExpired = user.subscriptionEndDate && user.subscriptionEndDate < currentDate;
    const isActiveSubscription = user.isActive && !isExpired;
    
    // Update user status if subscription expired
    if (user.isActive && isExpired) {
      user.isActive = false;
      user.updatedAt = new Date();
      await user.save();
    }

    console.log('JWT Secret:', process.env.JWT_SECRET); // Add this line
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const response = {
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        subscriptionStatus: {
          hasSubscription: !!user.subscriptionPlan.planId,
          isActive: isActiveSubscription,
          isExpired: isExpired,
          plan: user.subscriptionPlan,
          endDate: user.subscriptionEndDate
        }
      }
    };

    // If user is inactive or subscription expired, indicate need for subscription
    if (!isActiveSubscription && user.role !== 'admin') {
      response.requiresSubscription = true;
      response.message = 'Subscription required';
    }

    return res.status(200).json(response);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};