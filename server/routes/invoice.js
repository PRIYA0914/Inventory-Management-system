import express from 'express';
import authMiddleware from '../Middleware/AuthMiddleware.js';
import {
  createInvoice,
  getInvoices,
  getInvoice,
  updateInvoice,
  deleteInvoice,
  getLastInvoiceNumber,
  returnInvoice
} from '../controllers/InvoiceController.js';
import Invoice from '../models/invoice.js';

const router = express.Router();

router.post('/', authMiddleware, createInvoice);
router.get('/last-invoice-number', authMiddleware, getLastInvoiceNumber);
router.get('/', authMiddleware, getInvoices);
router.get('/:id', authMiddleware, getInvoice);
router.put('/:id', authMiddleware, updateInvoice);
router.delete('/:id', authMiddleware, deleteInvoice);
router.put('/:id/return', authMiddleware, returnInvoice);

export default router;