import mongoose from "mongoose";

const StockMovementSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  itemId: { type: String },
  itemname: { type: String },
  movementType: { type: String, enum: ["in", "out"], required: true },
  quantity: { type: Number, required: true },
  referenceType: { 
    type: String, 
    enum: ["invoice", "purchaseOrder", "salesOrder", "productIn", "productOut"],
    required: true 
  },
  referenceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  date: { type: Date, default: Date.now },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  note: { type: String },
  openingStock: { type: Number },
  closingStock: { type: Number }
});

export default mongoose.model("StockMovement", StockMovementSchema);