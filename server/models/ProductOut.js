import mongoose from 'mongoose';

const ProductOutSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, // Fixed ref name
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier'},
  quantity: { type: Number, required: true },
  reason: { type: String, required: true },
  date: { type: Date, default: Date.now },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

export default mongoose.model('ProductOut', ProductOutSchema);