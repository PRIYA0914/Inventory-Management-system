import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  ownerId : {type : mongoose.Schema.Types.ObjectId, ref: 'User'}
});

export default mongoose.model('Category', categorySchema);