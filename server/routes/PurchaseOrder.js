import express from 'express';
import { createPurchaseOrder, getAllPurchaseOrders, updatePurchaseOrder, getLastPONumber } from '../controllers/PurchaseOrderController.js';
import AuthMiddleware from '../Middleware/AuthMiddleware.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
 

const router = express.Router();

router.post('/', AuthMiddleware, createPurchaseOrder);
router.get('/', AuthMiddleware, getAllPurchaseOrders);
router.put('/:id', AuthMiddleware, updatePurchaseOrder);
router.get('/last-po-number', AuthMiddleware, getLastPONumber);
// POST /api/orders/:id/approval
router.post("/orders/:id/approval", async (req, res) => {
  const { name, role, status } = req.body;
  const order = await PurchaseOrder.findById(req.params.id); // or SalesOrder
  order.approvals.push({ name, role, status });
  order.status = status === "approved" ? "approved" : "rejected";
  await order.save();
  res.json(order);
});

export default router;