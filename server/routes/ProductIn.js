import express from 'express';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';
import { 
  addProductIn, 
  getProductIns, 
  updateProductIn, 
  deleteProductIn 
} from '../controllers/ProductInController.js';

const router = express.Router();

// Add routes
router.post('/', authMiddleware, addProductIn);
router.get('/', authMiddleware, getProductIns);
router.put('/:id', authMiddleware, updateProductIn);
router.delete('/:id', authMiddleware, deleteProductIn);

export default router;