import ProductIn from '../models/ProductIn.js';
import Products from '../models/Products.js';
import Supplier from '../models/Supplier.js';
import StockMovement from '../models/StockMovement.js';

// CREATE ProductIn
export const addProductIn = async (req, res) => {
  try {
    const { product, supplier, quantity, reason, date } = req.body;
    
    console.log('Request body:', req.body);
    console.log('User ID:', req.userId);
    
    // Validate required fields
    if (!product|| !quantity || !reason || !date) {
      return res.status(400).json({ 
        message: 'All fields are required including date.',
        missing: {
          product: !product,
          supplier: !supplier,
          quantity: !quantity,
          reason: !reason,
          date: !date
        }
      });
    }

    // Validate and convert date
    const providedDate = new Date(date);
    if (isNaN(providedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format.' });
    }

    const prod = await Products.findOne({ _id: product, ownerId: req.userId });
    if (!prod) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const openingStock = prod.stock;

    // Save ProductIn
    const productIn = new ProductIn({
      product,
      supplier,
      quantity: Number(quantity),
      reason,
      date: providedDate,
      ownerId: req.userId
    });
    await productIn.save();

    // Update product stock (add quantity)
    const updatedProd = await Products.findOneAndUpdate(
      { _id: product, ownerId: req.userId },
      { $inc: { stock: Number(quantity) } },
      { new: true }
    );

    const closingStock = updatedProd.stock;

    // Log stock movement
    await StockMovement.create({
      productId: updatedProd._id,
      itemId: updatedProd.itemId,
      itemname: updatedProd.name,
      movementType: "in",
      quantity: Number(quantity),
      referenceType: "productIn",
      referenceId: productIn._id,
      user: req.userId,
      note: reason,
      openingStock,
      closingStock
    });

    console.log('ProductIn saved successfully:', productIn);
    
    res.status(201).json({ 
      message: 'Stock added and product updated successfully.', 
      productIn,
      updatedStock: updatedProd.stock
    });
  } catch (err) {
    console.error('Add ProductIn error:', err);
    res.status(500).json({ 
      message: 'Server error while adding stock.',
      error: err.message 
    });
  }
};

export const getProductIns = async (req, res) => {
  try {
    console.log('Fetching ProductIns for user:', req.userId);
    
    const ins = await ProductIn.find({ ownerId: req.userId })
      .populate('product', 'name stock sku')
      .populate('supplier', 'name')
      .sort({ date: -1 }); // Sort by user-provided date, most recent first
      
    console.log('Found ProductIns:', ins.length);
    res.json(ins);
  } catch (err) {
    console.error('Get ProductIns error:', err);
    res.status(500).json({ 
      message: 'Error fetching product-in records.',
      error: err.message 
    });
  }
};

// UPDATE ProductIn
export const updateProductIn = async (req, res) => {
  try {
    const { id } = req.params;
    const { product, supplier, quantity, reason, date } = req.body;

    console.log('Updating ProductIn:', { id, product, supplier, quantity, reason, date });

    // Validate required fields
    if (!product || !supplier || !quantity || !reason || !date) {
      return res.status(400).json({ message: 'All fields are required including date.' });
    }

    // Validate date
    const providedDate = new Date(date);
    if (isNaN(providedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format.' });
    }

    // Find the existing record
    const existingRecord = await ProductIn.findOne({ _id: id, ownerId: req.userId });
    if (!existingRecord) {
      return res.status(404).json({ message: 'Product In record not found.' });
    }

    // Calculate the difference in quantity
    const oldQuantity = existingRecord.quantity;
    const newQuantity = Number(quantity);
    const quantityDifference = newQuantity - oldQuantity;

    // Update the ProductIn record
    const updatedRecord = await ProductIn.findOneAndUpdate(
      { _id: id, ownerId: req.userId },
      {
        product,
        supplier,
        quantity: newQuantity,
        reason,
        date: providedDate // Use the user-provided date
      },
      { new: true }
    ).populate('product', 'name stock').populate('supplier', 'name');

    // Update product stock accordingly
    const prod = await Products.findOneAndUpdate(
      { _id: product, ownerId: req.userId },
      { $inc: { stock: quantityDifference } },
      { new: true }
    );

    if (!prod) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    // Log reversal for old quantity
    await StockMovement.create({
      productId: prod._id,
      itemId: prod.itemId,
      itemname: prod.name,
      movementType: "out",
      quantity: oldQuantity,
      referenceType: "productIn",
      referenceId: existingRecord._id,
      user: req.userId,
      note: "Product In Update Reversal"
    });

    // Log new movement for new quantity
    await StockMovement.create({
      productId: prod._id,
      itemId: prod.itemId,
      itemname: prod.name,
      movementType: "in",
      quantity: newQuantity,
      referenceType: "productIn",
      referenceId: updatedRecord._id,
      user: req.userId,
      note: "Product In Updated"
    });

    res.json({ 
      message: 'Product In record updated successfully.', 
      productIn: updatedRecord,
      updatedStock: prod.stock
    });
  } catch (err) {
    console.error('Update ProductIn error:', err);
    res.status(500).json({ 
      message: 'Server error while updating record.',
      error: err.message 
    });
  }
};

// DELETE ProductIn
export const deleteProductIn = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the record to delete
    const record = await ProductIn.findOne({ _id: id, ownerId: req.userId });
    if (!record) {
      return res.status(404).json({ message: 'Product In record not found.' });
    }

    // Get product and opening stock before update
    const prodBefore = await Products.findOne({ _id: record.product, ownerId: req.userId });
    if (!prodBefore) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    const openingStock = prodBefore.stock;

    // Update product stock (subtract the quantity that was added)
    const prodAfter = await Products.findOneAndUpdate(
      { _id: record.product, ownerId: req.userId },
      { $inc: { stock: -record.quantity } },
      { new: true }
    );
    const closingStock = prodAfter.stock;

    // Log reversal (removal of stock-in)
    await StockMovement.create({
      productId: prodAfter._id,
      itemId: prodAfter.itemId,
      itemname: prodAfter.name,
      movementType: "out",
      quantity: record.quantity,
      referenceType: "productIn",
      referenceId: record._id,
      user: req.userId,
      note: "Product In Deleted",
      openingStock,
      closingStock
    });

    // Delete the record
    await ProductIn.findOneAndDelete({ _id: id, ownerId: req.userId });

    res.json({ 
      message: 'Product In record deleted and stock updated successfully.',
      updatedStock: prodAfter.stock
    });
  } catch (err) {
    console.error('Delete ProductIn error:', err);
    res.status(500).json({ 
      message: 'Server error while deleting record.',
      error: err.message 
    });
  }
};