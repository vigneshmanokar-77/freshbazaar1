const express = require('express');
const router = express.Router();
const { sendWhatsApp } = require('../controllers/whatsapp');
const { adminOnly } = require('../middleware/auth');
const Order = require('../models/Order');

// POST /api/whatsapp/send - Manual send (Admin)
router.post('/send', adminOnly, async (req, res) => {
  try {
    const { phone, type, orderId, amount, customerName, status } = req.body;
    const result = await sendWhatsApp({ phone, type, orderId, amount, customerName, status });
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/whatsapp/resend/:orderId - Resend for an order
router.post('/resend/:orderId', adminOnly, async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const { type = 'status_update' } = req.body;
    const result = await sendWhatsApp({
      phone: order.customer.phone,
      type,
      orderId: order.orderId,
      amount: order.totalAmount,
      customerName: order.customer.name,
      status: order.deliveryStatus,
    });
    order.notificationLog.push({ type, message: `Manual resend: ${type}`, sentAt: new Date() });
    await order.save();
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
