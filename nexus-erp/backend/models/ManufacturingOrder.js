const mongoose = require('mongoose');

const moComponentSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    productName: { type: String },
    requiredQty: { type: Number, default: 0 },
    consumedQty: { type: Number, default: 0 },
    unit: { type: String, default: 'pcs' },
  },
  { _id: true }
);

const moOperationSchema = new mongoose.Schema(
  {
    operationName: { type: String },
    workCenter: { type: String },
    duration: { type: Number, default: 0 },
    sequence: { type: Number, default: 1 },
    done: { type: Boolean, default: false },
  },
  { _id: true }
);

const manufacturingOrderSchema = new mongoose.Schema(
  {
    moNumber: { type: String, unique: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String },
    quantity: { type: Number, required: true, min: 1 },
    finishedQty: { type: Number, default: 0 },
    bom: { type: mongoose.Schema.Types.ObjectId, ref: 'BOM' },
    responsiblePerson: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    productionLine: { type: String, default: '' },
    dueDate: { type: Date },
    components: [moComponentSchema],
    operations: [moOperationSchema],
    status: {
      type: String,
      enum: ['Draft', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Draft',
    },
    notes: { type: String, default: '' },
    autoCreated: { type: Boolean, default: false },
    relatedSalesOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', default: null },
  },
  { timestamps: true }
);

manufacturingOrderSchema.pre('save', async function (next) {
  if (!this.moNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('ManufacturingOrder').countDocuments();
    this.moNumber = `MO-${year}-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('ManufacturingOrder', manufacturingOrderSchema);
