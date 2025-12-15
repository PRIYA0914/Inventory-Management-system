import express from 'express';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';
import {
  createQuotation,
  getQuotations,
  getQuotation,
  updateQuotation,
  deleteQuotation
} from '../controllers/QuotationController.js';
import Quotation from '../models/quotation.js';

const router = express.Router();

router.post('/', authMiddleware, createQuotation);
router.get('/last-quotation-number', authMiddleware, async (req, res) => {
  try {
    const lastQuotation = await Quotation.findOne().sort({ createdAt: -1 });
    res.json({ lastQuotationNumber: lastQuotation?.quotationNumber || null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/', authMiddleware, getQuotations);
router.get('/:id', authMiddleware, getQuotation);
router.put('/:id', authMiddleware, updateQuotation);
router.delete('/:id', authMiddleware, deleteQuotation);

export default router;