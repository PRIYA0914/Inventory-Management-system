import express from 'express';
import StockMovement from '../models/StockMovement.js';
import authMiddleware from '../Middleware/AuthMiddleware.js';

const router = express.Router();

// GET /api/stock-movements - Only logs for logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const logs = await StockMovement.find({ user: req.userId })
      .sort({ date: -1 })
      .limit(500);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;