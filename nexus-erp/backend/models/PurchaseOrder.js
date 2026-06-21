const mongoose = require('mongoose');

const poLineSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String },
    orderedQty: { type: Number, required: true, min: 1 },
    receivedQty: { type: Number, default: 0 },
    costPrice: { type: Number, required: true, min: 0 },
    subtotal: { type: Number },
  },
  { _id: true }
);

const purchaseOrderSchema = new mongoose.Schema(
  {
    poNumber: { type: String, unique: true },
    vendor: { type: String, required: true },
    responsiblePerson: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    items: [poLineSchema],
    total: { type: Number, default: 0 },
    dueDate: { type: Date },
    status: {
      type: String,
      enum: ['Draft', 'Confirmed', 'Partially Received', 'Received', 'Cancelled'],
      default: 'Draft',
    },
    notes: { type: String, default: '' },
    autoCreated: { type: Boolean, default: false },
    relatedSalesOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', default: null },
  },
  { timestamps: true }
);

purchaseOrderSchema.pre('save', async function (next) {
  if (!this.poNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('PurchaseOrder').countDocuments();
    this.poNumber = `PO-${year}-${String(count + 1).padStart(3, '0')}`;
  }
  this.items = this.items.map((item) => {
    item.subtotal = item.orderedQty * item.costPrice;
    return item;
  });
  this.total = this.items.reduce((s, i) => s + (i.subtotal || 0), 0);
  next();
});

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
