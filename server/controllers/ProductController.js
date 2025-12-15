import ProductModel from '../models/Products.js';
import Category from '../models/Category.js';
import Supplier from '../models/Supplier.js';
import { authMiddleware } from '../Middleware/AuthMiddleware.js';

// Get all products, suppliers, and categories
export const getProducts = async (req, res) => {
  try {
    const ownerId = req.userId; // From auth middleware
    
    const products = await ProductModel.find({ ownerId })
      .populate('categoryId', 'name')
      .populate('supplierId', 'name');
    
    const Categories = await Category.find({ ownerId });
    const Suppliers = await Supplier.find({ ownerId });
    
    res.json({
      success: true,
      products,
      Categories,
      Suppliers
    });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ success: false, message: 'Error fetching products' });
  }
};

// Add new product
export const addProduct = async (req, res) => {
  try {
    const ownerId = req.userId; // From auth middleware

    // Accept all fields from frontend
    const {
      name,
      description,
      sellingPrice,
      purchasePrice,
      stock,
      categoryId,
      supplierId,
      sku,
      unit,
      hsncode,
      cgst,
      sgst,
      igst,
      cess,
      totalTax,
      lowStock,
      normalStock,
      excessStock,
      itemId
    } = req.body;

    // Validate required fields
    if (!name || !itemId || !purchasePrice || !sellingPrice || !stock || !categoryId || !supplierId) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be filled',
        missing: {
          name: !name,
          itemId: !itemId,
          purchasePrice: !purchasePrice,
          sellingPrice: !sellingPrice,
          stock: !stock,
          categoryId: !categoryId,
          supplierId: !supplierId
        }
      });
    }

    // Create new product with all fields
    const newProduct = new ProductModel({
      name,
      description: description || '',
      sellingPrice: Number(sellingPrice),
      purchasePrice: Number(purchasePrice),
      stock: Number(stock),
      categoryId,
      supplierId,
      sku,
      unit,
      hsncode,
      cgst: Number(cgst) || 0,
      sgst: Number(sgst) || 0,
      igst: Number(igst) || 0,
      cess: Number(cess) || 0,
      totalTax: Number(totalTax) || 0,
      lowStock,
      normalStock,
      excessStock,
      itemId,
      ownerId
    });

    const savedProduct = await newProduct.save();

    res.status(201).json({
      success: true,
      message: 'Product added successfully',
      product: savedProduct
    });
  } catch (err) {
    console.error('Error adding product:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to add product',
      error: err.message
    });
  }
};

// Update product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.userId;

    // Accept all fields from frontend for update
    const updateFields = { ...req.body };

    // Ensure numeric fields are numbers
    if (updateFields.sellingPrice) updateFields.sellingPrice = Number(updateFields.sellingPrice);
    if (updateFields.purchasePrice) updateFields.purchasePrice = Number(updateFields.purchasePrice);
    if (updateFields.stock) updateFields.stock = Number(updateFields.stock);
    if (updateFields.cgst) updateFields.cgst = Number(updateFields.cgst);
    if (updateFields.sgst) updateFields.sgst = Number(updateFields.sgst);
    if (updateFields.igst) updateFields.igst = Number(updateFields.igst);
    if (updateFields.cess) updateFields.cess = Number(updateFields.cess);
    if (updateFields.totalTax) updateFields.totalTax = Number(updateFields.totalTax);

    const updatedProduct = await ProductModel.findOneAndUpdate(
      { _id: id, ownerId },
      updateFields,
      { new: true }
    ).populate('categoryId', 'name').populate('supplierId', 'name');

    if (!updatedProduct) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: err.message
    });
  }
};

// Delete product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.userId;

    const deletedProduct = await ProductModel.findOneAndDelete({ _id: id, ownerId });

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: err.message
    });
  }
};