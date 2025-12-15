import PurchaseOrder from '../models/PurchaseOrder.js';

export const createPurchaseOrder = async (req, res) => {
  try {
    // Get user ID from token (assuming you use req.user from AuthMiddleware)
    const userId = req.userId;

    console.log("req.user:", req.user);
    console.log("userId:", userId);

    // Attach ownerId to each item
    const itemsWithOwner = (req.body.items || []).map(item => ({
      ...item,
      ownerId: userId,
    }));

    // Attach ownerId to purchase order
    const po = new PurchaseOrder({
      ...req.body,
      items: itemsWithOwner,
      createdBy: userId,
      status: 'pending'
    });

    await po.save();
    res.status(201).json({ success: true, purchaseOrder: po });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const getAllPurchaseOrders = async (req, res) => {
  try {
    const orders = await PurchaseOrder.find({ createdBy: req.userId }).sort({ createdAt: -1 });
    res.json({ success: true, purchaseOrders: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updatePurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const update = req.body;
    const updatedPO = await PurchaseOrder.findByIdAndUpdate(id, update, { new: true });
    if (!updatedPO) {
      return res.status(404).json({ message: "Purchase order not found" });
    }
    res.json(updatedPO);
  } catch (err) {
    res.status(500).json({ message: "Failed to update purchase order", error: err.message });
  }
};

export const getLastPONumber = async (req, res) => {
  try {
    const lastPO = await PurchaseOrder.findOne({ createdBy: req.userId }).sort({ createdAt: -1 });
    res.json({ success: true, lastPONumber: lastPO?.poNumber || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};