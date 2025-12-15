import express from 'express';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';
import { getUsers, deleteUser, getProfile, updateProfile, getUserById } from '../controllers/UserController.js';

const router = express.Router();

router.get('/', authMiddleware, getUsers);
router.get('/profile', authMiddleware, getProfile);
router.get('/:id', authMiddleware, getUserById); // Add this route
router.put('/profile', authMiddleware, updateProfile);
router.delete('/:id', authMiddleware, deleteUser);

export default router;