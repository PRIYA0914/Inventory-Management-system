import express from "express";
import ProductModel from "../models/Products.js";
import { authMiddleware } from '../Middleware/AuthMiddleware.js';
import { getDashboardData } from '../controllers/AdminDashboardController.js';
import { getEnhancedDashboardData } from '../controllers/EnhancedAdminDashboardController.js';

const router = express.Router();

router.get("/stats", async (req, res) => {
  try {
    const [totalProducts, totalStockAgg, todayOrders, revenueAgg] = await Promise.all([
      ProductModel.countDocuments(),
      ProductModel.aggregate([{ $group: { _id: null, total: { $sum: "$stock" } } }]),
      OrderModel.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }),
      OrderModel.aggregate([{ $group: { _id: null, total: { $sum: "$price" } } }]),
    ]);

    const totalStock = totalStockAgg[0]?.total || 0;
    const revenue = revenueAgg[0]?.total || 0;

    const outOfStockProducts = await ProductModel.find({ stock: 0 }).populate("categoryId", "name").select("name categoryId");
    const lowStockProducts = await ProductModel.find({ stock: { $gt: 0, $lte: 5 } }).populate("categoryId", "name").select("name stock categoryId");

    // Highest sale product
    const highSaleAgg = await OrderModel.aggregate([
      { $group: { _id: "$productId", totalSold: { $sum: "$quantity" } } },
      { $sort: { totalSold: -1 } },
      { $limit: 1 }
    ]);
    let highSaleProduct = null;
    if (highSaleAgg.length) {
      const prod = await ProductModel.findById(highSaleAgg[0]._id).populate("categoryId", "name");
      highSaleProduct = {
        name: prod?.name || "N/A",
        categoryName: prod?.categoryId?.name || "N/A",
        totalSold: highSaleAgg[0].totalSold
      };
    }

    res.json({
      totalProducts,
      totalStock,
      todayOrders,
      revenue,
      outOfStockProducts: outOfStockProducts.map(p => ({
        _id: p._id,
        name: p.name,
        categoryName: p.categoryId?.name || "N/A"
      })),
      lowStockProducts: lowStockProducts.map(p => ({
        _id: p._id,
        name: p.name,
        stock: p.stock,
        categoryName: p.categoryId?.name || "N/A"
      })),
      highSaleProduct
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch dashboard stats", error: err.message });
  }
});

// GET /api/admin/dashboard
router.get('/', authMiddleware, getDashboardData);

// GET /api/admin/dashboard/enhanced - NEW ENHANCED ENDPOINT
router.get('/enhanced', authMiddleware, getEnhancedDashboardData);

export default router;

