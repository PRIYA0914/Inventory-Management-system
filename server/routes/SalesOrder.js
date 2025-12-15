import express from 'express';
import { createSalesOrder, getAllSalesOrders, updateSalesOrder, getLastSONumber } from '../controllers/SalesOrderController.js';
import AuthMiddleware from '../Middleware/AuthMiddleware.js';
import SalesOrder from '../models/SalesOrder.js';

const router = express.Router();

router.post('/', AuthMiddleware, createSalesOrder);
router.get('/', AuthMiddleware, getAllSalesOrders);
router.put('/:id', AuthMiddleware, updateSalesOrder);
router.get('/last-so-number',AuthMiddleware, getLastSONumber);
// POST /api/orders/:id/approval
router.post("/orders/:id/approval", async (req, res) => {
  const { name, role, status } = req.body;
  const order = await SalesOrder.findById(req.params.id);
  order.approvals.push({ name, role, status });
  order.status = status === "approved" ? "approved" : "rejected";
  await order.save();
  res.json(order);
});
export default router;
