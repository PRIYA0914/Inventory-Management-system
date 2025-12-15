import mongoose from 'mongoose';

const QuotationItemSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    itemname: { type: String, required: true },
  itemId: { type: String, required: true },
  hsncode: { type: String },
  quantity: { type: Number, required: true },
  unit: { type: String },
  rate: { type: Number, required: true },
  taxableAmount: { type: Number, required: true },
  total: { type: Number, required: true }
});

const QuotationSchema = new mongoose.Schema({
  quotationNumber: { type: String, required: true, unique: true },
  quotationDate: { type: Date, required: true },
  deliveryDate: { type: Date },
  status: { type: String, default: 'pending' },
  quotationType: { type: String, enum: ['sales', 'purchase'], required: true },
  SOnumber: { type: String },
  
  
 
 merchants : {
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
  items: [QuotationItemSchema],
  noOfItems: { type: Number, required: true },
  quotationAmount: { type: Number, required: true },
  quotationAmountWords: { type: String },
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
  discount: { type: Number, default: 0 },
  additionalCharges: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Quotation', QuotationSchema);
