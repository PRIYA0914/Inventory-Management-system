import Products from '../models/Products.js';
import ProductIn from '../models/ProductIn.js';
import ProductOut from '../models/ProductOut.js';
import Category from '../models/Category.js';
import Supplier from '../models/Supplier.js';
import Invoice from '../models/invoice.js';
import SalesOrder from '../models/SalesOrder.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import PlannerTask from '../models/PlannerTask.js';
import StockMovement from '../models/StockMovement.js';
import mongoose from 'mongoose';

export const getDashboardData = async (req, res) => {
  try {
    console.log('Dashboard request for user:', req.userId);
    
    const ownerId = new mongoose.Types.ObjectId(req.userId);

    // Get all products for the user (without category populate since it's not in schema)
    const products = await Products.find({ ownerId }).lean();
    console.log('Found products:', products.length);
    
    // Get all categories to create a lookup map
    const categories = await Category.find({ ownerId }).lean();
    const categoryMap = {};
    categories.forEach(cat => {
      categoryMap[cat._id.toString()] = cat.name;
    });
    
    // Add category names to products manually
    const productsWithCategories = products.map(product => ({
      ...product,
      categoryName: product.categoryId ? categoryMap[product.categoryId.toString()] || 'No Category' : 'No Category'
    }));
    
    // Total Products
    const totalProducts = productsWithCategories.length;
    
    // Total Stock (sum of all product stocks)
    const totalStock = productsWithCategories.reduce((sum, product) => sum + (product.stock || 0), 0);
    
    // Out of Stock Products (stock = 0)
    const outOfStockProducts = productsWithCategories.filter(product => (product.stock || 0) === 0);
    
    // Low Stock Products (stock <= 5 and > 0)
    const lowStockThreshold = 5;
    const lowStockProducts = productsWithCategories.filter(product => {
      const stock = product.stock || 0;
      return stock > 0 && stock <= lowStockThreshold;
    });

    // Get counts for categories and suppliers
    const totalCategories = await Category.countDocuments({ ownerId });
    const totalSuppliers = await Supplier.countDocuments({ ownerId });

    // Initialize default values
    let highestSaleProduct = { name: 'No sales yet', totalSold: 0 };
    let recentActivities = [];
    let monthlyStockIn = 0;
    let monthlyStockOut = 0;

    try {
      // Get ProductOut records to find highest sold product
      const productOutRecords = await ProductOut.find({ ownerId })
        .populate('product', 'name')
        .lean();

      console.log('Found ProductOut records:', productOutRecords.length);

      // Calculate total quantities sold per product
      const salesByProduct = {};
      productOutRecords.forEach(record => {
        if (record.product && record.product._id) {
          const productId = record.product._id.toString();
          const productName = record.product.name;
          
          if (!salesByProduct[productId]) {
            salesByProduct[productId] = {
              name: productName,
              totalSold: 0
            };
          }
          salesByProduct[productId].totalSold += record.quantity || 0;
        }
      });

      // Find highest sold product
      let maxSold = 0;
      Object.values(salesByProduct).forEach(product => {
        if (product.totalSold > maxSold) {
          maxSold = product.totalSold;
          highestSaleProduct = {
            name: product.name,
            totalSold: product.totalSold
          };
        }
      });

      // Monthly stock movements
      const currentMonth = new Date();
      const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      
      const monthlyStockInResult = await ProductIn.aggregate([
        { $match: { ownerId: ownerId, createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: "$quantity" } } }
      ]);
      
      const monthlyStockOutResult = await ProductOut.aggregate([
        { $match: { ownerId: ownerId, createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: "$quantity" } } }
      ]);

      monthlyStockIn = monthlyStockInResult[0]?.total || 0;
      monthlyStockOut = monthlyStockOutResult[0]?.total || 0;

      // Recent Activities (last 5 from each)
      const recentProductIns = await ProductIn.find({ ownerId })
        .populate('product', 'name')
        .populate('supplier', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean();

      const recentProductOuts = await ProductOut.find({ ownerId })
        .populate('product', 'name')
        .populate('supplier', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean();

      // Combine recent activities
      recentActivities = [
        ...recentProductIns.map(record => ({
          type: 'Stock In',
          product: record.product?.name || 'Unknown',
          supplier: record.supplier?.name || 'Unknown',
          quantity: record.quantity || 0,
          reason: record.reason || 'No reason',
          date: record.createdAt,
          color: '#28a745'
        })),
        ...recentProductOuts.map(record => ({
          type: 'Stock Out',
          product: record.product?.name || 'Unknown',
          supplier: record.supplier?.name || 'Unknown',
          quantity: record.quantity || 0,
          reason: record.reason || 'No reason',
          date: record.createdAt,
          color: '#dc3545'
        }))
      ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);

    } catch (stockError) {
      console.log('Error fetching stock data:', stockError.message);
      // Continue with default values
    }

    const currentMonth = new Date();
    const dashboardData = {
      // Main Stats
      totalProducts,
      totalStock,
      totalCategories,
      totalSuppliers,
      
      // Stock Status
      outOfStockProducts: {
        count: outOfStockProducts.length,
        products: outOfStockProducts.map(p => ({
          name: p.name || 'Unknown',
          category: p.categoryName || 'No Category',
          sku: p.sku || 'No SKU'
        }))
      },
      
      lowStockProducts: {
        count: lowStockProducts.length,
        threshold: lowStockThreshold,
        products: lowStockProducts.map(p => ({
          name: p.name || 'Unknown',
          stock: p.stock || 0,
          category: p.categoryName || 'No Category',
          sku: p.sku || 'No SKU'
        }))
      },
      
      // Sales Info
      highestSaleProduct,
      
      // Monthly Stats
      monthlyStats: {
        stockIn: monthlyStockIn,
        stockOut: monthlyStockOut,
        month: currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })
      },
      
      // Recent Activities
      recentActivities,
      
      // Stock Distribution
      stockDistribution: productsWithCategories
        .map(p => ({
          name: p.name || 'Unknown',
          stock: p.stock || 0,
          category: p.categoryName || 'No Category'
        }))
        .sort((a, b) => b.stock - a.stock)
        .slice(0, 10)
    };

    console.log('Dashboard data prepared successfully');
    res.json(dashboardData);
    
  } catch (error) {
    console.error('Dashboard data error:', error);
    res.status(500).json({ 
      message: 'Error fetching dashboard data',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};