import express from 'express';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';
import { addSupplier, getSupplier, updateSupplier, deleteSupplier } from '../controllers/SupplierController.js';
import ProductModel from '../models/Products.js';
import Supplier from '../models/Supplier.js';

const router = express.Router();

router.post('/add', authMiddleware, addSupplier);
router.get('/', authMiddleware, getSupplier);
router.put('/:id', authMiddleware, updateSupplier);
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // Check if any product uses this supplier for this user
    const linked = await ProductModel.findOne({ supplierId: req.params.id, ownerId: req.userId });
    if (linked) {
      return res.status(400).json({ message: 'Cannot delete: Supplier is assigned to one or more products.' });
    }
    const deleted = await Supplier.findOneAndDelete({ _id: req.params.id, ownerId: req.userId });
    if (!deleted) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    res.json({ message: 'Supplier deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete supplier.' });
  }
});

export default router;
