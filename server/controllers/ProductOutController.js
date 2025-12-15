import ProductOut from '../models/ProductOut.js';
import Products from '../models/Products.js';
import Supplier from '../models/Supplier.js';
import StockMovement from '../models/StockMovement.js';

// CREATE ProductOut
export const addProductOut = async (req, res) => {
  try {
    const { product, supplier, quantity, reason, date } = req.body;
    
    console.log('Request body:', req.body);
    console.log('User ID:', req.userId);
    
    // Validate required fields - date is optional, will use current date if not provided
    if (!product|| !quantity || !reason) {
      return res.status(400).json({ 
        message: 'Product, supplier, quantity, and reason are required.',
        missing: {
          product: !product,
          supplier: !supplier,
          quantity: !quantity,
          reason: !reason
        }
      });
    }

    // Use provided date or current date
    const recordDate = date ? new Date(date) : new Date();
    
    // Validate date if provided
    if (date && isNaN(recordDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format.' });
    }

    // Check if sufficient stock exists
    const prod = await Products.findOne({ _id: product, ownerId: req.userId });
    if (!prod) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (prod.stock < Number(quantity)) {
      return res.status(400).json({ 
        message: `Insufficient stock. Available: ${prod.stock}, Requested: ${quantity}` 
      });
    }

    const openingStock = prod.stock;

    // Save ProductOut
    const productOut = new ProductOut({
      product,
      supplier,
      quantity: Number(quantity),
      reason,
      date: recordDate,
      ownerId: req.userId
    });
    await productOut.save();

    // Update product stock (subtract quantity)
    const updatedProd = await Products.findOneAndUpdate(
      { _id: product, ownerId: req.userId },
      { $inc: { stock: -Number(quantity) } },
      { new: true }
    );

    const closingStock = updatedProd.stock;

    // Log stock movement
    await StockMovement.create({
      productId: updatedProd._id,
      itemId: updatedProd.itemId,
      itemname: updatedProd.name,
      movementType: "out",
      quantity: Number(quantity),
      referenceType: "productOut",
      referenceId: productOut._id,
      user: req.userId,
      note: reason,
      openingStock,
      closingStock
    });

    console.log('ProductOut saved successfully:', productOut);
    
    res.status(201).json({ 
      message: 'Stock removed and product updated successfully.', 
      productOut,
      updatedStock: updatedProd.stock
    });
  } catch (err) {
    console.error('Add ProductOut error:', err);
    res.status(500).json({ 
      message: 'Server error while removing stock.',
      error: err.message 
    });
  }
};

// UPDATE ProductOut
export const updateProductOut = async (req, res) => {
  try {
    const { id } = req.params;
    const { product, supplier, quantity, reason, date } = req.body;

    console.log('Updating ProductOut:', { id, product, supplier, quantity, reason, date });

    // Validate required fields - date is optional
    if (!product || !supplier || !quantity || !reason) {
      return res.status(400).json({ message: 'Product, supplier, quantity, and reason are required.' });
    }

    // Use provided date or keep existing date
    const existingRecord = await ProductOut.findOne({ _id: id, ownerId: req.userId });
    if (!existingRecord) {
      return res.status(404).json({ message: 'Product Out record not found.' });
    }

    const recordDate = date ? new Date(date) : existingRecord.date;
    
    // Validate date if provided
    if (date && isNaN(recordDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format.' });
    }

    // Calculate the difference in quantity
    const oldQuantity = existingRecord.quantity;
    const newQuantity = Number(quantity);
    const quantityDifference = newQuantity - oldQuantity;

    // Check if sufficient stock exists for the update
    const prod = await Products.findOne({ _id: product, ownerId: req.userId });
    if (!prod) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    // Check if we have enough stock (current stock + old quantity - new quantity >= 0)
    const currentAvailableStock = prod.stock + oldQuantity;
    if (currentAvailableStock < newQuantity) {
      return res.status(400).json({ 
        message: `Insufficient stock for update. Available: ${currentAvailableStock}, Requested: ${newQuantity}` 
      });
    }

    const openingStock = prod.stock + oldQuantity; // before reversal

    // Log reversal for old quantity
    await StockMovement.create({
      productId: prod._id,
      itemId: prod.itemId,
      itemname: prod.name,
      movementType: "in",
      quantity: oldQuantity,
      referenceType: "productOut",
      referenceId: existingRecord._id,
      user: req.userId,
      note: "Product Out Update Reversal",
      openingStock: prod.stock,
      closingStock: prod.stock + oldQuantity
    });

    // Update the ProductOut record
    const updatedRecord = await ProductOut.findOneAndUpdate(
      { _id: id, ownerId: req.userId },
      {
        product,
        supplier,
        quantity: newQuantity,
        reason,
        date: recordDate
      },
      { new: true }
    ).populate('product', 'name stock').populate('supplier', 'name');

    // Update product stock accordingly
    const updatedProd = await Products.findOneAndUpdate(
      { _id: product, ownerId: req.userId },
      { $inc: { stock: -quantityDifference } },
      { new: true }
    );

    // Log new movement for new quantity
    await StockMovement.create({
      productId: prod._id,
      itemId: prod.itemId,
      itemname: prod.name,
      movementType: "out",
      quantity: newQuantity,
      referenceType: "productOut",
      referenceId: updatedRecord._id,
      user: req.userId,
      note: "Product Out Updated",
      openingStock: updatedProd.stock + newQuantity,
      closingStock: updatedProd.stock
    });

    res.json({ 
      message: 'Product Out record updated successfully.', 
      productOut: updatedRecord,
      updatedStock: updatedProd.stock
    });
  } catch (err) {
    console.error('Update ProductOut error:', err);
    res.status(500).json({ 
      message: 'Server error while updating record.',
      error: err.message 
    });
  }
};

export const getProductOuts = async (req, res) => {
  try {
    console.log('Fetching ProductOuts for user:', req.userId);
    
    const outs = await ProductOut.find({ ownerId: req.userId })
      .populate('product', 'name stock sku')
      .populate('supplier', 'name')
      .sort({ date: -1 });
      
    console.log('Found ProductOuts:', outs.length);
    res.json(outs);
  } catch (err) {
    console.error('Get ProductOuts error:', err);
    res.status(500).json({ 
      message: 'Error fetching product-out records.',
      error: err.message 
    });
  }
};

// DELETE ProductOut
export const deleteProductOut = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the record to delete
    const record = await ProductOut.findOne({ _id: id, ownerId: req.userId });
    if (!record) {
      return res.status(404).json({ message: 'Product Out record not found.' });
    }

    // Update product stock (add back the quantity that was removed)
    const prod = await Products.findOneAndUpdate(
      { _id: record.product, ownerId: req.userId },
      { $inc: { stock: record.quantity } },
      { new: true }
    );
    if (!prod) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    // Log reversal (restoring stock)
    await StockMovement.create({
      productId: prod._id,
      itemId: prod.itemId,
      itemname: prod.name,
      movementType: "in",
      quantity: record.quantity,
      referenceType: "productOut",
      referenceId: record._id,
      user: req.userId,
      note: "Product Out Deleted",
      openingStock: prod.stock - record.quantity,
      closingStock: prod.stock
    });

    // Delete the record
    await ProductOut.findOneAndDelete({ _id: id, ownerId: req.userId });

    res.json({ 
      message: 'Product Out record deleted and stock updated successfully.',
      updatedStock: prod.stock
    });
  } catch (err) {
    console.error('Delete ProductOut error:', err);
    res.status(500).json({ 
      message: 'Server error while deleting record.',
      error: err.message 
    });
  }
};

// Keep existing functions for backward compatibility
export const createProductOut = addProductOut;