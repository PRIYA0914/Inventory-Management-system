import Quotation from '../models/quotation.js';

// Create Quotation
export const createQuotation = async (req, res) => {
  try {
    // Use req.userId as set by your middleware
    const quotation = new Quotation({ ...req.body, createdBy: req.userId });
    await quotation.save();
    res.status(201).json(quotation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
 
// Get All Quotations
export const getQuotations = async (req, res) => {
  try {
    const quotations = await Quotation.find({ createdBy: req.userId }).sort({ createdAt: -1 });
    res.json(quotations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get Single Quotation
export const getQuotation = async (req, res) => {
  try {
    const quotation = await Quotation.findOne({ _id: req.params.id, createdBy: req.userId });
    if (!quotation) return res.status(404).json({ message: "Not found" });
    res.json(quotation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update Quotation
export const updateQuotation = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!quotation) return res.status(404).json({ message: "Not found" });
    res.json(quotation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete Quotation
export const deleteQuotation = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndDelete(req.params.id);
    if (!quotation) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};