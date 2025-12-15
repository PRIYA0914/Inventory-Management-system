import mongoose from 'mongoose';

const SalesOrderItemSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  itemname: { type: String, required: true },
  itemId: { type: String, required: true },
  hsncode: { type: String },
  quantity: { type: Number, required: true },
  unit: { type: String },
  rate: { type: Number, required: true },
  taxableAmount: { type: Number, required: true },
  total: { type: Number, required: true },
  stock: { type: Number, required: true }
});

const SalesOrderSchema = new mongoose.Schema({
  soNumber: { type: String, required: true, unique: true },
  soDate: { type: Date, required: true },
  deliveryDate: { type: Date },
  status: { type: String, default: 'pending' },
  
  // Supplier details (default to user address)
  supplier: {
    name: { type: String, required: true },
    address: { type: String, required: true },
    gstin: { type: String },
    state: { type: String },
    country: { type: String },
    postalCode: { type: String }
  },
  
  // Buyer details (selectable)
  buyer: {
    name: { type: String, required: true },
    address: { type: String, required: true },
    gstin: { type: String },
    state: { type: String },
    country: { type: String },
    postalCode: { type: String }
  },
  
  shippingDetails: {
    address: { type: String, required: true },
    state: { type: String },
    country: { type: String },
    postalCode: { type: String }
  },
  
  items: [SalesOrderItemSchema],
  noOfItems: { type: Number, required: true },
  soAmount: { type: Number, required: true },
  soAmountWords: { type: String },
  totalBeforeTax: { type: Number },
  cgst: { type: Number, default: 0 },
  sgst: { type: Number, default: 0 },
  igst: { type: Number, default: 0 },
  cess: { type: Number, default: 0 },
  totalTax: { type: Number, default: 0 },
  totalAfterTax: { type: Number },
  grandTotal: { type: Number },
  terms: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  authorisedSignatory: { type: String },
  logo: { type: String },

  approvals: [
    {
      name: { type: String, required: true },
      role: { type: String, required: true },
      status: { type: String, enum: ["approved", "rejected"], required: true },
      date: { type: Date, default: Date.now }
    }
  ]
}, { timestamps: true });

export default mongoose.model('SalesOrder', SalesOrderSchema);
