import express from 'express';
import { addCategory, getCategories, updateCategory } from '../controllers/CategoryController.js';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';
import CategoryModel from '../models/Category.js';
import ProductModel from '../models/Products.js';

const router = express.Router();

router.get('/list', authMiddleware, getCategories);
router.post('/add', authMiddleware, addCategory);

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // Check if any product uses this category for this user
    const linked = await ProductModel.findOne({ categoryId: req.params.id, ownerId: req.userId });
    if (linked) {
      return res.status(400).json({ message: 'Cannot delete: Category is assigned to one or more products.' });
    }
    const deleted = await CategoryModel.findOneAndDelete({ _id: req.params.id, ownerId: req.userId });
    if (!deleted) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json({ message: 'Category deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete category' });
  }
});

router.put('/:id', authMiddleware, updateCategory);

export default router;