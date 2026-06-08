const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const { sendWhatsApp } = require('../controllers/whatsapp');

// POST /api/orders - Create order
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { customer, items, paymentMethod = 'razorpay', notes } = req.body;

    if (!customer || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Customer info and items required.' });
    }

    // Validate items and calculate prices
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}.` });
      }
      const discountedPrice = product.discountedPrice;
      const itemSubtotal = discountedPrice * item.quantity;
      subtotal += itemSubtotal;
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        discountedPrice,
        unit: product.unit,
        quantity: item.quantity,
        subtotal: itemSubtotal,
      });
    }

    const deliveryFee = subtotal >= 500 ? 0 : 40;
    const totalAmount = subtotal + deliveryFee;

    const order = await Order.create({
      customer,
      items: orderItems,
      subtotal,
      deliveryFee,
      totalAmount,
      paymentMethod,
      userId: req.user?._id || null,
      notes,
      statusHistory: [{ status: 'Order Placed', message: 'Order placed successfully', updatedBy: 'system' }],
      estimatedDelivery: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    });

    // Deduct stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
    }

    // Send WhatsApp notification
    try {
      await sendWhatsApp({
        phone: customer.phone,
        type: 'order_placed',
        orderId: order.orderId,
        amount: totalAmount,
        customerName: customer.name,
      });
      order.whatsappSent = true;
      order.notificationLog.push({ type: 'order_placed', message: 'Order confirmation WhatsApp sent', sentAt: new Date() });
      await order.save();
    } catch (waErr) {
      console.error('WhatsApp send error:', waErr.message);
    }

    // Emit to admin socket
    const io = req.app.get('io');
    if (io) {
      io.to('admin_room').emit('newOrder', { order });
    }

    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders/:id - Get by orderId (public tracking)
router.get('/track/:orderId', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    // Return limited info for tracking
    res.json({
      success: true,
      order: {
        orderId: order.orderId,
        deliveryStatus: order.deliveryStatus,
        paymentStatus: order.paymentStatus,
        statusHistory: order.statusHistory,
        estimatedDelivery: order.estimatedDelivery,
        totalAmount: order.totalAmount,
        customer: { name: order.customer.name, city: order.customer.address.city },
        items: order.items.map(i => ({ name: i.name, quantity: i.quantity, image: i.image })),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/orders/status/:id - Update delivery status (Admin)
router.patch('/status/:id', adminOnly, async (req, res) => {
  try {
    const { deliveryStatus, message } = req.body;
    const validStatuses = ['Order Placed', 'Preparing', 'Packed', 'Out for Delivery', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(deliveryStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid delivery status.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    order.deliveryStatus = deliveryStatus;
    order.statusHistory.push({
      status: deliveryStatus,
      message: message || `Order status updated to ${deliveryStatus}`,
      updatedBy: 'admin',
    });

    if (deliveryStatus === 'Delivered') {
      order.deliveredAt = new Date();
    }

    await order.save();

    // Real-time update via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(`order_${order.orderId}`).emit('statusUpdate', {
        orderId: order.orderId,
        deliveryStatus,
        statusHistory: order.statusHistory,
      });
      io.to('admin_room').emit('orderUpdated', { orderId: order.orderId, deliveryStatus });
    }

    // Send WhatsApp notification
    try {
      await sendWhatsApp({
        phone: order.customer.phone,
        type: 'status_update',
        orderId: order.orderId,
        status: deliveryStatus,
        customerName: order.customer.name,
        amount: order.totalAmount,
      });
      order.notificationLog.push({ type: 'status_update', message: `Status WhatsApp sent: ${deliveryStatus}`, sentAt: new Date() });
      await order.save();
    } catch (waErr) {
      console.error('WhatsApp error:', waErr.message);
    }

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders - Admin: all orders
router.get('/', adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, paymentStatus, search } = req.query;
    const filter = {};
    if (status) filter.deliveryStatus = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (search) {
      filter.$or = [
        { orderId: { $regex: search, $options: 'i' } },
        { 'customer.phone': { $regex: search, $options: 'i' } },
        { 'customer.name': { $regex: search, $options: 'i' } },
      ];
    }
    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Order.countDocuments(filter),
    ]);
    res.json({ success: true, orders, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders/:id - Full order details (Admin)
router.get('/:id', adminOnly, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
