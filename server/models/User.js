import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  address: String,
  role: String,
  gstin: String,
  placeOfSupply: String,
  postalCode: String,
  purchaseOrderTerms: { type: String, default: "" },
  saleOrderTerms: { type: String, default: "" },
  saleInvoiceTerms: { type: String, default: "" },
  saleQuotationTerms: { type: String, default: "" },
  purchaseQuotationTerms: { type: String, default: "" },
  purchaseInvoiceTerms: { type: String, default: "" },
  outwardDocumentTerms: { type: String, default: "" },
  inwardDocumentTerms: { type: String, default: "" },
  bankName: { type: String, default: "" },
  accountNumber: { type: String, default: "" },
  ifscCode: { type: String, default: "" },
  upiId: { type: String, default: "" },
  
  // Subscription fields
  isActive: { type: Boolean, default: false },
  subscriptionPlan: {
    planId: { type: String, default: null },
    planName: { type: String, default: null },
    duration: { type: Number, default: null }, // in months
    price: { type: Number, default: null }
  },
  subscriptionStartDate: { type: Date, default: null },
  subscriptionEndDate: { type: Date, default: null },
  paymentHistory: [{
    paymentId: { type: String, required: true },
    orderId: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: { type: String, required: true },
    planDuration: { type: Number, required: true },
    paymentDate: { type: Date, default: Date.now },
    razorpaySignature: { type: String, required: true }
  }],
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model("User", userSchema);