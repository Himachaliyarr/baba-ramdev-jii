const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    address: { type: String, required: true, trim: true, maxlength: 1000 },
    quantity: { type: Number, required: true, min: 1, max: 10 },
    unitPrice: { type: Number, required: true, default: 4999 },
    total: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'confirmed'], default: 'pending' },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Order', orderSchema);
