import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  itemId: {
    type: String,
    required: true,
    unique: true
  },
  purchasePrice: {
    type: Number,
    required: true
  },
  sellingPrice: {
    type: Number,
    required: true
  },
  stock: {
    type: Number,
    required: true,
    default: 0
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  supplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lowStock: {
    type: String,
 
  },
  normalStock: {
    type: String,
     
  },
  excessStock: {
    type: String,
    
  },
  unit: {
    type: String,
  },
  sku: {
  type: String,
},
  hsncode: {
    type: String,
  },
  cgst: {
    type: Number,
    default: 0
  },
  sgst: {
    type: Number,
    default: 0
  },
  igst: {
    type: Number,
    default: 0
  },
  cess: {
    type: Number,
    default: 0
  },
  totalTax: {
    type: Number,
    default: 0
  },
  
}, {
  timestamps: true
});

export default mongoose.model('Product', productSchema);

