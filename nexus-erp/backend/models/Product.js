const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    category: { type: String, default: '' },
    costPrice: { type: Number, required: true, min: 0 },
    salesPrice: { type: Number, required: true, min: 0 },
    onHandQty: { type: Number, default: 0, min: 0 },
    reservedQty: { type: Number, default: 0, min: 0 },
    procurementMethod: { type: String, enum: ['Purchase', 'Manufacturing'], default: 'Purchase' },
    procureOnDemand: { type: Boolean, default: false },
    vendor: { type: String, default: '' },
    bom: { type: mongoose.Schema.Types.ObjectId, ref: 'BOM', default: null },
    status: { type: String, enum: ['Active', 'Archived'], default: 'Active' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('freeToUseQty').get(function () {
  return Math.max(0, this.onHandQty - this.reservedQty);
});

module.exports = mongoose.model('Product', productSchema);
