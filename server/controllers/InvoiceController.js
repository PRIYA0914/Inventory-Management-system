import Invoice from '../models/invoice.js';
import Product from '../models/Products.js'; // Adjust path if needed
import StockMovement from "../models/StockMovement.js";

// Helper: Adjust stock for each item
async function adjustStock(items, type, revert = false, referenceType = "invoice", referenceId = null, userId = null, invoiceNumber = "") {
  for (const item of items) {
    const qty = Number(item.quantity) || 0;
    if (!item.itemId) continue;
    const product = await Product.findOne({ itemId: item.itemId });
    if (!product) continue;

    let movementType, movementQty;
    let openingStock = product.stock;
    let closingStock;

    if (type === "sales") {
      if (revert) {
        closingStock = openingStock + qty;
        movementType = "in";
        movementQty = qty;
        product.stock = closingStock;
      } else {
        closingStock = openingStock - qty;
        movementType = "out";
        movementQty = qty;
        product.stock = closingStock;
      }
    } else if (type === "purchase") {
      if (revert) {
        closingStock = openingStock - qty;
        movementType = "out";
        movementQty = qty;
        product.stock = closingStock;
      } else {
        closingStock = openingStock + qty;
        movementType = "in";
        movementQty = qty;
        product.stock = closingStock;
      }
    }
    if (product.stock < 0) product.stock = 0;
    await product.save();

    await StockMovement.create({
      productId: product._id,
      itemId: product.itemId,
      itemname: product.name,
      movementType,
      quantity: movementQty,
      referenceType,
      referenceId,
      user: userId,
      note: invoiceNumber,
      openingStock,
      closingStock: product.stock
    });
  }
}

// CREATE Invoice
export const createInvoice = async (req, res) => {
  try {
    const invoiceData = {
      ...req.body,
      createdBy: req.userId,
    };
    const invoice = await Invoice.create(invoiceData);
    await adjustStock(
      invoice.items,
      invoice.invoiceType,
      false,
      "invoice",
      invoice._id,
      req.userId,
      invoice.invoiceNumber // Pass invoice number as note
    );
    res.status(201).json(invoice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get All Invoices
export const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ createdBy: req.userId }).sort({ createdAt: -1 });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get Single Invoice
export const getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, createdBy: req.userId });
    if (!invoice) return res.status(404).json({ message: "Not found" });
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE Invoice
export const updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });

    // Reverse previous stock movement with reversal note
    await adjustStock(
      invoice.items,
      invoice.invoiceType,
      true,
      "invoice",
      invoice._id,
      req.userId,
      `reversal ${invoice.invoiceNumber}`
    );

    Object.assign(invoice, req.body);
    await invoice.save();

    // Apply new stock movement with invoice number as note
    await adjustStock(
      invoice.items,
      invoice.invoiceType,
      false,
      "invoice",
      invoice._id,
      req.userId,
      invoice.invoiceNumber
    );

    res.json(invoice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Mark Invoice as Returned (instead of delete)
export const returnInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });

    // Reverse stock movement with returned note
    await adjustStock(
      invoice.items,
      invoice.invoiceType,
      true,
      "invoice",
      invoice._id,
      req.userId,
      `returned ${invoice.invoiceNumber}`
    );

    invoice.status = "returned";
    await invoice.save();

    res.json({ message: "Invoice marked as returned", invoice });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE Invoice
export const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });

    // Reverse stock movement with deleted note
    await adjustStock(
      invoice.items,
      invoice.invoiceType,
      true,
      "invoice",
      invoice._id,
      req.userId,
      `deleted ${invoice.invoiceNumber}`
    );

    await invoice.deleteOne();
    res.json({ message: "Invoice deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get Last Invoice Number for current user and type
export const getLastInvoiceNumber = async (req, res) => {
  try {
    const { type } = req.query; // 'sales' or 'purchase'
    const lastInvoice = await Invoice.findOne({
      createdBy: req.userId,
      invoiceType: type
    }).sort({ createdAt: -1 });
    res.json({ lastInvoiceNumber: lastInvoice?.invoiceNumber || null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};