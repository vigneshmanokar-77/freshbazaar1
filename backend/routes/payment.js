const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Order = require('../models/Order');
const { sendWhatsApp } = require('../controllers/whatsapp');

// Lazy-load Razorpay to avoid crash if not configured
function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.includes('YOUR_KEY')) {
    return null;
  }
  const Razorpay = require('razorpay');
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

// POST /api/payment/create - Create Razorpay order
router.post('/create', async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const razorpay = getRazorpay();
    if (!razorpay) {
      // Demo mode: simulate payment
      return res.json({
        success: true,
        demo: true,
        razorpayOrderId: 'demo_' + Date.now(),
        amount: order.totalAmount * 100,
        currency: 'INR',
        keyId: 'demo_key',
        orderDetails: order,
      });
    }

    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(order.totalAmount * 100), // paise
      currency: 'INR',
      receipt: order.orderId,
      notes: {
        orderId: order.orderId,
        customerName: order.customer.name,
        customerPhone: order.customer.phone,
      },
    });

    order.razorpayOrderId = rzpOrder.id;
    await order.save();

    res.json({
      success: true,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      orderDetails: order,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/payment/verify - Verify Razorpay signature
router.post('/verify', async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    // Demo mode
    if (razorpayOrderId?.startsWith('demo_')) {
      order.paymentStatus = 'Paid';
      order.razorpayPaymentId = 'demo_pay_' + Date.now();
      order.paidAt = new Date();
      await order.save();

      try {
        await sendWhatsApp({
          phone: order.customer.phone,
          type: 'payment_success',
          orderId: order.orderId,
          amount: order.totalAmount,
          customerName: order.customer.name,
        });
      } catch (e) {}

      return res.json({ success: true, message: 'Payment verified (demo mode).', order });
    }

    // Real signature verification
    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      order.paymentStatus = 'Failed';
      await order.save();
      return res.status(400).json({ success: false, message: 'Payment signature verification failed.' });
    }

    order.paymentStatus = 'Paid';
    order.razorpayPaymentId = razorpayPaymentId;
    order.razorpaySignature = razorpaySignature;
    order.paidAt = new Date();
    await order.save();

    // Send payment success WhatsApp
    try {
      await sendWhatsApp({
        phone: order.customer.phone,
        type: 'payment_success',
        orderId: order.orderId,
        amount: order.totalAmount,
        customerName: order.customer.name,
      });
      order.notificationLog.push({ type: 'payment_success', message: 'Payment success WhatsApp sent', sentAt: new Date() });
      await order.save();
    } catch (waErr) {
      console.error('WhatsApp payment notification error:', waErr.message);
    }

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      io.to(`order_${order.orderId}`).emit('paymentConfirmed', { orderId: order.orderId });
      io.to('admin_room').emit('paymentReceived', { orderId: order.orderId, amount: order.totalAmount });
    }

    res.json({ success: true, message: 'Payment verified successfully.', order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/payment/config
router.get('/config', (req, res) => {
  res.json({
    success: true,
    keyId: process.env.RAZORPAY_KEY_ID || 'demo',
    demo: !process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.includes('YOUR_KEY'),
  });
});

module.exports = router;
