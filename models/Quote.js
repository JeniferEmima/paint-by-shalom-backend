const mongoose = require('mongoose');

const lineSchema = new mongoose.Schema(
  { label: String, amount: Number },
  { _id: false }
);

const quoteSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true },
    customer:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    lines:        { type: [lineSchema], default: [] },
    discount:     { type: Number, default: 0 },
    finalAmount:  { type: Number, default: 0 },
    status:       { type: String, enum: ['draft', 'sent'], default: 'draft' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quote', quoteSchema);
