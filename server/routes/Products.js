import express from 'express';
import { getProducts, addProduct, updateProduct, deleteProduct } from '../controllers/ProductController.js';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';
import StockMovement from "../models/StockMovement.js";

const router = express.Router();

router.get('/', authMiddleware, getProducts);
router.post('/add', authMiddleware, addProduct);
router.put('/:id', authMiddleware, updateProduct);
router.delete('/:id', authMiddleware, deleteProduct);

router.get("/stock-movements", authMiddleware, async (req, res) => {
  try {
    const logs = await StockMovement.find({ user: req.userId }).sort({ date: -1 }).limit(500);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;