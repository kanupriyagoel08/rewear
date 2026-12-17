const { Schema, model } = require('mongoose');
module.exports = model('Item', new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, required: true },
  size: { type: String, default: 'Free size' },
  condition: { type: String, default: 'Good' },
  type: { type: String, enum: ['exchange', 'donate', 'resale'], default: 'exchange' },
  price: { type: Number, default: 0 },
  images: [String],
  status: { type: String, enum: ['available', 'swapped'], default: 'available' },
  reports: [{ by: { type: Schema.Types.ObjectId, ref: 'User' }, reason: String, at: { type: Date, default: Date.now } }],
}, { timestamps: true }));
