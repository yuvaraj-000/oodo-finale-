const mongoose = require('mongoose');

const orderLineSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String },
    orderedQty: { type: Number, required: true, min: 1 },
    deliveredQty: { type: Number, default: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    subtotal: { type: Number },
  },
  { _id: true }
);

const salesOrderSchema = new mongoose.Schema(
  {
    soNumber: { type: String, unique: true },
    customerName: { type: String, required: true },
    customerAddress: { type: String, default: '' },
    salesPerson: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    orderLines: [orderLineSchema],
    tax: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['Draft', 'Confirmed', 'Partially Delivered', 'Delivered', 'Cancelled'],
      default: 'Draft',
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

// Auto-generate soNumber
salesOrderSchema.pre('save', async function (next) {
  if (!this.soNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('SalesOrder').countDocuments();
    this.soNumber = `SO-${year}-${String(count + 1).padStart(3, '0')}`;
  }
  // Recalculate totals
  this.orderLines = this.orderLines.map((line) => {
    line.subtotal = line.orderedQty * line.unitPrice;
    return line;
  });
  const subtotalSum = this.orderLines.reduce((s, l) => s + (l.subtotal || 0), 0);
  this.total = subtotalSum + (subtotalSum * (this.tax / 100));
  next();
});

module.exports = mongoose.model('SalesOrder', salesOrderSchema);
