import mongoose from 'mongoose';

const SupplierSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    gstin: { type: String }, // <-- Added GSTIN
      type: { type: String, enum: ["supplier", "buyer"], required: true }, // <-- Add this line
    shippingAddress: { type: String }, // <-- Added Shipping Address
    createdAt: { type: Date, default: Date.now },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

const SupplierModel = mongoose.model('Supplier', SupplierSchema);
export default SupplierModel;