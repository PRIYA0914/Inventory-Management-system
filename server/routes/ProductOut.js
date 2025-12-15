import express from 'express';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';
import { 
  addProductOut, 
  getProductOuts, 
  updateProductOut, 
  deleteProductOut,
  createProductOut // Keep for backward compatibility
} from '../controllers/ProductOutController.js';

const router = express.Router();

// Add routes
router.post('/', authMiddleware, addProductOut);
router.get('/', authMiddleware, getProductOuts);
router.put('/:id', authMiddleware, updateProductOut);
router.delete('/:id', authMiddleware, deleteProductOut);

export default router;


