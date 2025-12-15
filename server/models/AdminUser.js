import mongoose from 'mongoose';

const adminUserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
   
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    default: 'superadmin'
  },
  razorpayKeyId: {
    type: String,
    required: true,
    
  },
  razorpayKeySecret: {
    type: String,
    required: true,
    
  },
  subscriptionPlans: [{
    duration: {
      type: Number, // in months
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    features: [{
      type: String
    }]
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save middleware to hash password and set defaults
adminUserSchema.pre('save', async function(next) {
  // Hash password if it's modified
  if (this.isModified('password')) {
    const bcrypt = await import('bcryptjs');
    this.password = await bcrypt.default.hash(this.password, 10);
  }
  
  // Set default subscription plans if new
  if (this.isNew && this.subscriptionPlans.length === 0) {
    this.subscriptionPlans = [
      {
        name: '1 Month Plan',
        duration: 1,
        price: 2000,
        features: ['Full Access', 'Email Support', 'Basic Reports']
      },
      {
        name: '6 Months Plan', 
        duration: 6,
        price: 10000,
        features: ['Full Access', 'Priority Support', 'Advanced Reports', 'Export Data']
      },
      {
        name: '12 Months Plan',
        duration: 12,
        price: 20000,
        features: ['Full Access', '24/7 Support', 'Premium Reports', 'API Access', 'Custom Integrations']
      }
    ];
  }
  
  // Set default password if new and no password set
  if (this.isNew && !this.password) {
    const bcrypt = await import('bcryptjs');
    this.password = await bcrypt.default.hash('superadmin123', 10);
  }
  
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model("AdminUser", adminUserSchema);