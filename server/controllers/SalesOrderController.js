import SalesOrder from '../models/SalesOrder.js';

export const createSalesOrder = async (req, res) => {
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

    // Attach ownerId to sales order
    const so = new SalesOrder({
      ...req.body,
      items: itemsWithOwner,
      createdBy: userId,
      status: 'pending'
    });

    await so.save();
    res.status(201).json({ success: true, salesOrder: so });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const getAllSalesOrders = async (req, res) => {
  try {
    const orders = await SalesOrder.find({ createdBy: req.userId }).sort({ createdAt: -1 });
    res.json({ success: true, salesOrders: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateSalesOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const update = req.body;
    const updatedSO = await SalesOrder.findByIdAndUpdate(id, update, { new: true });
    if (!updatedSO) {
      return res.status(404).json({ message: "Sales order not found" });
    }
    res.json(updatedSO);
  } catch (err) {
    res.status(500).json({ message: "Failed to update sales order", error: err.message });
  }
};

export const getLastSONumber = async (req, res) => {
  try {
    const lastSO = await SalesOrder.findOne({ createdBy: req.userId }).sort({ createdAt: -1 });
    res.json({ success: true, lastSONumber: lastSO?.soNumber || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
