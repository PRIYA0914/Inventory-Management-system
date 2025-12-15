import express from "express";
import ProductModel from "../models/Products.js";
import Category from "../models/Category.js";
import User from "../models/User.js"; // Import the User model

const router = express.Router();

// GET /api/customer/products
router.get("/", async (req, res) => {
  try {
    // Fetch products and populate category name
    const products = await ProductModel.find()
      .populate("categoryId", "name")
      .select("name price stock categoryId");

    // Format response to match your frontend table
    const formatted = products.map((p) => ({
      id: p._id,
      name: p.name,
      category: p.categoryId?.name || "",
      price: p.price,
      stock: p.stock,
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch products", error: error.message });
  }
});

// GET /api/customer/profile/:id
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id, '-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
});

export default router;