const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  image: String,
  price: Number,
  discountedPrice: Number,
  unit: String,
  quantity: { type: Number, required: true, min: 1 },
  subtotal: Number,
});

const statusHistorySchema = new mongoose.Schema({
  status: String,
  message: String,
  timestamp: { type: Date, default: Date.now },
  updatedBy: String,
});

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
    default: () => 'FB' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase(),
  },
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      landmark: String,
    },
  },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  deliveryFee: { type: Number, default: 40 },
  discount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },

  // Payment
  paymentMethod: {
    type: String,
    enum: ['razorpay', 'cod'],
    default: 'razorpay',
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
    default: 'Pending',
    index: true,
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  paidAt: Date,

  // Delivery Status
  deliveryStatus: {
    type: String,
    enum: ['Order Placed', 'Preparing', 'Packed', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Order Placed',
    index: true,
  },
  statusHistory: [statusHistorySchema],
  estimatedDelivery: Date,
  deliveredAt: Date,

  // Notifications
  whatsappSent: { type: Boolean, default: false },
  notificationLog: [{
    type: String,
    message: String,
    sentAt: Date,
  }],

  notes: String,
}, { timestamps: true });

// Auto-calculate totals
orderSchema.pre('save', function (next) {
  this.subtotal = this.items.reduce((sum, item) => sum + item.subtotal, 0);
  this.totalAmount = this.subtotal + this.deliveryFee - this.discount;
  next();
});

orderSchema.index({ 'customer.phone': 1 });
orderSchema.index({ orderId: 1 });
orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
