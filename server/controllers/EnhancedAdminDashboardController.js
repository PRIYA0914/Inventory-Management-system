import Product from '../models/Products.js';
import ProductIn from '../models/ProductIn.js';
import ProductOut from '../models/ProductOut.js';
import Category from '../models/Category.js';
import Supplier from '../models/Supplier.js';
import Invoice from '../models/invoice.js';
import SalesOrder from '../models/SalesOrder.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import PlannerTask from '../models/PlannerTask.js';
import StockMovement from '../models/StockMovement.js';
import Quotation from '../models/quotation.js';
import mongoose from 'mongoose';

export const getEnhancedDashboardData = async (req, res) => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.userId);
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // 1. TOP OVERVIEW SECTION
    
    // Sales Today/Month (from SalesOrder and Invoices)
    const salesTodayOrders = await SalesOrder.aggregate([
      { $match: { createdBy: ownerId, createdAt: { $gte: startOfToday } } },
      { $group: { _id: null, total: { $sum: "$soAmount" }, count: { $sum: 1 } } }
    ]);
    
    const salesMonthOrders = await SalesOrder.aggregate([
      { $match: { createdBy: ownerId, createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: "$soAmount" }, count: { $sum: 1 } } }
    ]);

    const salesTodayInvoices = await Invoice.aggregate([
      { $match: { createdBy: ownerId, invoiceType: "sales", createdAt: { $gte: startOfToday } } },
      { $group: { _id: null, total: { $sum: "$invoiceAmount" }, count: { $sum: 1 } } }
    ]);

    const salesMonthInvoices = await Invoice.aggregate([
      { $match: { createdBy: ownerId, invoiceType: "sales", createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: "$invoiceAmount" }, count: { $sum: 1 } } }
    ]);

    // Purchases Today/Month
    const purchasesTodayOrders = await PurchaseOrder.aggregate([
      { $match: { createdBy: ownerId, createdAt: { $gte: startOfToday } } },
      { $group: { _id: null, total: { $sum: "$poAmount" }, count: { $sum: 1 } } }
    ]);

    const purchasesMonthOrders = await PurchaseOrder.aggregate([
      { $match: { createdBy: ownerId, createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: "$poAmount" }, count: { $sum: 1 } } }
    ]);

    const purchasesTodayInvoices = await Invoice.aggregate([
      { $match: { createdBy: ownerId, invoiceType: "purchase", createdAt: { $gte: startOfToday } } },
      { $group: { _id: null, total: { $sum: "$invoiceAmount" }, count: { $sum: 1 } } }
    ]);

    const purchasesMonthInvoices = await Invoice.aggregate([
      { $match: { createdBy: ownerId, invoiceType: "purchase", createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: "$invoiceAmount" }, count: { $sum: 1 } } }
    ]);

    // Inventory Value
    const inventoryValue = await Product.aggregate([
      { $match: { ownerId: ownerId } },
      { $addFields: { value: { $multiply: ["$stock", "$sellingPrice"] } } },
      { $group: { _id: null, totalValue: { $sum: "$value" } } }
    ]);

    // Low Stock Alerts - UPDATED to use product's lowStock field
    const lowStockProducts = await Product.find({ 
      ownerId: ownerId, 
      $expr: { $lt: ["$stock", { $toDouble: "$lowStock" }] },
      stock: { $gt: 0 } // Only products that have stock but are below threshold
    }).select('name stock lowStock').lean();

    // Suppliers & Buyers Count
    const suppliersCount = await Supplier.countDocuments({ ownerId: ownerId, type: "supplier" });
    const buyersCount = await Supplier.countDocuments({ ownerId: ownerId, type: "buyer" });

    // Pending Orders
    const pendingSalesOrders = await SalesOrder.countDocuments({ createdBy: ownerId, status: "pending" });
    const pendingPurchaseOrders = await PurchaseOrder.countDocuments({ createdBy: ownerId, status: "pending" });
    const pendingInvoices = await Invoice.countDocuments({ createdBy: ownerId, status: "pending" });

    // 2. SALES & PURCHASES TRENDS
    
    // Last 7 days sales trend
    const salesTrend = await SalesOrder.aggregate([
      { $match: { createdBy: ownerId, createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: { 
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        sales: { $sum: "$soAmount" },
        count: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ]);

    // Last 7 days purchase trend
    const purchaseTrend = await PurchaseOrder.aggregate([
      { $match: { createdBy: ownerId, createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: { 
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        purchases: { $sum: "$poAmount" },
        count: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ]);

    // Top Selling Products (from Sales Invoices)
    const topSellingProducts = await Invoice.aggregate([
      { $match: { createdBy: ownerId, invoiceType: "sales" } },
      { $unwind: "$items" },
      { $lookup: { from: "products", localField: "items.itemId", foreignField: "itemId", as: "product" } },
      { $unwind: "$product" },
      { $group: {
          _id: "$product._id",
          name: { $first: "$product.name" },
          totalSold: { $sum: "$items.quantity" },
          value: { $sum: { $multiply: ["$items.quantity", "$product.sellingPrice"] } }
      }},
      { $sort: { totalSold: -1 } },
      { $limit: 5 }
    ]);

    // Top Purchased Products (from Purchase Invoices)
    const topPurchasedProducts = await Invoice.aggregate([
      { $match: { createdBy: ownerId, invoiceType: "purchase" } },
      { $unwind: "$items" },
      { $lookup: { from: "products", localField: "items.itemId", foreignField: "itemId", as: "product" } },
      { $unwind: "$product" },
      { $group: {
          _id: "$product._id",
          name: { $first: "$product.name" },
          totalPurchased: { $sum: "$items.quantity" },
          value: { $sum: { $multiply: ["$items.quantity", "$product.purchasePrice"] } }
      }},
      { $sort: { totalPurchased: -1 } },
      { $limit: 5 }
    ]);

    // 3. INVENTORY SECTION
    
    // Out of Stock Products
    const outOfStockProducts = await Product.find({ ownerId: ownerId, stock: 0 }).select('name sku').lean();

    // Fast Moving vs Slow Moving Items (based on last 30 days movement)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    // 1. Aggregate sales (out) from Invoices (sales)
  const invoiceSales = await Invoice.aggregate([
  { $match: { createdBy: ownerId, invoiceType: "sales", createdAt: { $gte: thirtyDaysAgo } } },
  { $unwind: "$items" },
  { $group: { _id: "$items.itemId", totalOut: { $sum: "$items.quantity" } } }
]);

    // 2. Aggregate out from ProductOut
const productOuts = await ProductOut.aggregate([
  { $match: { ownerId: ownerId, createdAt: { $gte: thirtyDaysAgo } } },
  { $lookup: { from: "products", localField: "product", foreignField: "_id", as: "productInfo" } },
  { $unwind: "$productInfo" },
  { $group: { _id: "$productInfo.itemId", totalOut: { $sum: "$quantity" } } }
]);
    // 3. Aggregate purchases (in) from Invoices (purchase)

const invoicePurchases = await Invoice.aggregate([
  { $match: { createdBy: ownerId, invoiceType: "purchase", createdAt: { $gte: thirtyDaysAgo } } },
  { $unwind: "$items" },
  { $group: { _id: "$items.itemId", totalIn: { $sum: "$items.quantity" } } }
]);
    // 4. Aggregate in from ProductIn
const productIns = await ProductIn.aggregate([
  { $match: { ownerId: ownerId, createdAt: { $gte: thirtyDaysAgo } } },
  { $lookup: { from: "products", localField: "product", foreignField: "_id", as: "productInfo" } },
  { $unwind: "$productInfo" },
  { $group: { _id: "$productInfo.itemId", totalIn: { $sum: "$quantity" } } }
]);
    // Combine all movements by productId
    const movementMap = new Map();

    // Helper to add movement
    function addMovement(arr, key, field) {
      arr.forEach(doc => {
        const id = doc._id?.toString();
        if (!id) return;
        if (!movementMap.has(id)) movementMap.set(id, { totalOut: 0, totalIn: 0 });
        movementMap.get(id)[field] += doc[field] || 0;
      });
    }

    addMovement(invoiceSales, "_id", "totalOut");
    addMovement(productOuts, "_id", "totalOut");
    addMovement(invoicePurchases, "_id", "totalIn");
    addMovement(productIns, "_id", "totalIn");

    // Fetch all products for this owner
    const allProducts = await Product.find({ ownerId: ownerId }).lean();

    // Build movement array for fast/slow logic using itemId as the key
    const productMovements = allProducts.map(prod => {
      const key = prod.itemId; // Use itemId (string) as the key
      const move = movementMap.get(key) || { totalOut: 0, totalIn: 0 };
      return {
        _id: prod._id,
        name: prod.name,
        stock: prod.stock,
        lowStock: Number(prod.lowStock) || 0,
        totalMoved: move.totalOut,
        totalIn: move.totalIn
      };
    });

    // Fast Moving: totalMoved >= 10 in last 30 days
    const fastMovingItems = productMovements
      .filter(p => p.totalMoved >= 10)
      .sort((a, b) => b.totalMoved - a.totalMoved)
      .slice(0, 10);

    // Slow Moving: totalMoved < lowStock threshold (but has some movement)
    const slowMovingItems = productMovements
      .filter(p => p.stock > 0 && p.totalMoved < p.lowStock)
      .sort((a, b) => a.totalMoved - b.totalMoved)
      .slice(0, 10);

    // 4. PRODUCTS SECTION
    
    // Top 5 Performing Products by Revenue (from Sales Invoices only)
    const topPerformingProducts = await Invoice.aggregate([
      { $match: { createdBy: ownerId, invoiceType: "sales" } },
      { $unwind: "$items" },
      { $lookup: { from: "products", localField: "items.itemId", foreignField: "itemId", as: "productInfo" } },
      { $unwind: "$productInfo" },
      { $group: { 
        _id: "$productInfo._id",
        name: { $first: "$productInfo.name" },
        totalQuantitySold: { $sum: "$items.quantity" },
        revenue: { $sum: { $multiply: ["$items.quantity", "$productInfo.sellingPrice"] } },
        profit: { $sum: { $multiply: ["$items.quantity", { $subtract: ["$productInfo.sellingPrice", "$productInfo.purchasePrice"] }] } }
      }},
      { $sort: { revenue: -1 } },
      { $limit: 5 }
    ]);

    // Dead Stock (no movement in last 60 days)
    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
    const deadStock = await Product.aggregate([
      { $match: { ownerId: ownerId, stock: { $gt: 0 } } },
      { $lookup: { 
        from: "stockmovements", 
        let: { productId: "$_id" },
        pipeline: [
          { $match: { 
            $expr: { $eq: ["$productId", "$$productId"] },
            date: { $gte: sixtyDaysAgo }
          }}
        ],
        as: "recentMovements"
      }},
      { $match: { recentMovements: { $size: 0 } } },
      { $project: { 
        name: 1, 
        stock: 1, 
        value: { $multiply: ["$stock", "$purchasePrice"] }
      }},
      { $sort: { value: -1 } },
      { $limit: 10 }
    ]);

    // 5. BUYERS & SUPPLIERS SECTION
    
    // Top 5 Buyers by Revenue
    const topBuyers = await SalesOrder.aggregate([
      { $match: { createdBy: ownerId } },
      { $group: { 
        _id: "$buyer.name",
        totalRevenue: { $sum: "$soAmount" },
        orderCount: { $sum: 1 }
      }},
      { $sort: { totalRevenue: -1 } },
      { $limit: 5 }
    ]);

    // Top 5 Suppliers by Volume/Value
    const topSuppliers = await PurchaseOrder.aggregate([
      { $match: { createdBy: ownerId } },
      { $group: { 
        _id: "$merchants.name",
        totalValue: { $sum: "$poAmount" },
        orderCount: { $sum: 1 }
      }},
      { $sort: { totalValue: -1 } },
      { $limit: 5 }
    ]);

    // 6. PLANNING SECTION
    
    // Upcoming Tasks (next 7 days)
    const upcomingTasks = await PlannerTask.find({
      ownerId: ownerId,
      dueDate: { 
        $gte: today,
        $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      },
      status: { $ne: "done" }
    }).populate('supplierOrBuyer', 'name').sort({ dueDate: 1 }).limit(10).lean();

    // 7. OTHER WIDGETS
    
    // Recent Activities
    const recentActivities = await StockMovement.find({ user: ownerId })
      .populate('productId', 'name') // <-- FIXED: use productId
      .sort({ date: -1 })
      .limit(10)
      .lean();

// ...existing code...

// P&L Snapshot (current month) - ONLY from Invoices
const monthlyRevenue = salesMonthInvoices[0]?.total || 0;
const monthlyCosts = purchasesMonthInvoices[0]?.total || 0;
const monthlyProfit = monthlyRevenue - monthlyCosts;

// ...existing code...

    // Compile all data
    const enhancedDashboardData = {
      // Top Overview
      overview: {
        salesToday: (salesTodayOrders[0]?.total || 0) + (salesTodayInvoices[0]?.total || 0),
        salesMonth: monthlyRevenue,
        purchasesToday: (purchasesTodayOrders[0]?.total || 0) + (purchasesTodayInvoices[0]?.total || 0),
        purchasesMonth: monthlyCosts,
        inventoryValue: inventoryValue[0]?.totalValue || 0,
        lowStockCount: lowStockProducts.length, // <-- fixed
        lowStockProducts: lowStockProducts,
        suppliersCount,
        buyersCount,
        pendingOrders: pendingSalesOrders + pendingPurchaseOrders,
        pendingInvoices
      },

      // Sales & Purchases
      salesPurchases: {
        salesTrend,
        purchaseTrend,
        topSellingProducts,
        topPurchasedProducts
      },

      // Inventory
      inventory: {
        outOfStockCount: outOfStockProducts.length, // <-- fixed
        outOfStockProducts,
        fastMovingItems,
        slowMovingItems,
        lowStockProducts
      },

      // Products
      products: {
        topPerformingProducts,
        deadStock
      },

      // Buyers & Suppliers
      buyersSuppliers: {
        topBuyers,
        topSuppliers
      },

      // Planning
      planning: {
        upcomingTasks
      },

      // Other Widgets
      widgets: {
        recentActivities,
        profitLoss: {
          revenue: monthlyRevenue,
          costs: monthlyCosts,
          profit: monthlyProfit,
          margin: monthlyRevenue > 0 ? ((monthlyProfit / monthlyRevenue) * 100).toFixed(2) : 0
        }
      }
    };

    res.json(enhancedDashboardData);

  } catch (error) {
    console.error('Enhanced dashboard error:', error);
    res.status(500).json({ 
      message: 'Error fetching enhanced dashboard data',
      error: error.message
    });
  }
};