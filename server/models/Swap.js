const { Schema, model } = require('mongoose');
module.exports = model('Swap', new Schema({
  item: { type: Schema.Types.ObjectId, ref: 'Item', required: true },
  offeredItem: { type: Schema.Types.ObjectId, ref: 'Item' },
  requester: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'cancelled'], default: 'pending' },
}, { timestamps: true }));
