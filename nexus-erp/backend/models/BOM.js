const mongoose = require('mongoose');

const componentSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String },
    quantity: { type: Number, required: true, min: 0.001 },
    unit: { type: String, default: 'pcs' },
  },
  { _id: true }
);

const operationSchema = new mongoose.Schema(
  {
    operationName: { type: String, required: true },
    workCenter: { type: String, default: '' },
    duration: { type: Number, default: 0 }, // in minutes
    sequence: { type: Number, default: 1 },
  },
  { _id: true }
);

const bomSchema = new mongoose.Schema(
  {
    bomNumber: { type: String, unique: true },
    finishedProduct: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    version: { type: String, default: 'v1.0' },
    components: [componentSchema],
    operations: [operationSchema],
    status: { type: String, enum: ['Draft', 'Active', 'Archived'], default: 'Draft' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

bomSchema.pre('save', async function (next) {
  if (!this.bomNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('BOM').countDocuments();
    this.bomNumber = `BOM-${year}-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('BOM', bomSchema);
