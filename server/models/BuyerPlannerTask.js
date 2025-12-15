import mongoose from "mongoose";

const BuyerPlannerTaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  dueDate: { type: Date, required: true },
  status: { type: String,  default: "pending" },
  priority: { type: String, enum: ["high", "medium", "low"], default: "medium" },
  supplierOrBuyer: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier" }, // can be supplier or buyer
  supplierOrBuyerType: { type: String  },
  invoiceNumber: String,
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("BuyerPlannerTask", BuyerPlannerTaskSchema);