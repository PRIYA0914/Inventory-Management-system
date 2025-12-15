import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import categoryRoutes from './routes/category.js';
import supplierRoutes from './routes/Supplier.js';
import productRoutes from './routes/Products.js';
import productInRoutes from './routes/ProductIn.js';
import productOutRoutes from './routes/ProductOut.js';
import userRoutes from './routes/User.js';
import adminDashboardRoutes from './routes/AdminDashboard.js';
import customerProductRoutes from './routes/CustomerProduct.js';
import purchaseOrderRoutes from './routes/PurchaseOrder.js';
import salesOrderRoutes from './routes/SalesOrder.js';
import quotationRoutes from './routes/Quotation.js';
import invoiceRoutes from './routes/invoice.js';
import stockMovementRoutes from './routes/StockMovement.js';
import plannerRoutes from './routes/Planner.js';
import buyerplannerRoutes from './routes/BuyerPlanner.js';
import subscriptionRoutes from './routes/Subscription.js';
import superAdminRoutes from './routes/SuperAdmin.js';
 
const app = express();
const PORT = process.env.PORT || 8000;  

// Middleware
app.use(cors());
app.use(express.json());
 
mongoose.connect(process.env.MONGO_URL)
  .then(() => {
    console.log('MongoDB connected successfully');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: "Inventory Management API Server is running!",
    version: "1.0.0",
    endpoints: {
     
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/supplier', supplierRoutes);
app.use('/api/products', productRoutes);
app.use('/api/product-in', productInRoutes);
app.use('/api/product-out', productOutRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/customer/products', customerProductRoutes);
app.use('/api/purchase-order', purchaseOrderRoutes);
app.use('/api/sales-order', salesOrderRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/stock-movements', stockMovementRoutes);
app.use('/api/planner', plannerRoutes);
app.use('/api/buyerplanner', buyerplannerRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/superadmin', superAdminRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});