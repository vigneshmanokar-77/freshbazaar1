const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  nameHindi: { type: String, trim: true },
  nameTamil: { type: String, trim: true },
  category: {
    type: String,
    required: true,
    enum: ['daily', 'seasonal', 'exotic'],
    index: true,
  },
  price: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0, max: 100 }, // percentage
  unit: { type: String, required: true }, // e.g. "1 kg", "500 g", "1 dozen"
  stock: { type: Number, required: true, default: 0 },
  image: { type: String, required: true },
  images: [String],
  description: { type: String },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviews: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  tags: [String],
  nutritionInfo: {
    calories: Number,
    carbs: String,
    vitamins: String,
    fiber: String,
  },
}, { timestamps: true });

productSchema.virtual('discountedPrice').get(function () {
  if (this.discount > 0) {
    return Math.round(this.price * (1 - this.discount / 100));
  }
  return this.price;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);
