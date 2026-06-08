// ============================================
// WhatsApp Notification Controller
// Supports: Twilio & Meta Cloud API
// ============================================

const WHATSAPP_MESSAGES = {
  order_placed: (data) => ({
    en: `🍎 *FreshBazaar Order Confirmed!*\n\nHello ${data.customerName}! 🎉\n\nYour order has been placed successfully.\n\n📦 *Order ID:* ${data.orderId}\n💰 *Total:* ₹${data.amount}\n\nWe'll start preparing your fresh fruits right away! Expected delivery in 45-60 minutes.\n\nTrack your order: freshbazaar.com/track/${data.orderId}\n\nThank you for choosing FreshBazaar! 🙏`,
    hi: `🍎 *FreshBazaar ऑर्डर कन्फर्म!*\n\nनमस्ते ${data.customerName}! 🎉\n\nआपका ऑर्डर सफलतापूर्वक दर्ज हो गया है।\n\n📦 *ऑर्डर ID:* ${data.orderId}\n💰 *कुल राशि:* ₹${data.amount}\n\nहम आपके ताज़े फल तैयार करना शुरू करेंगे! 45-60 मिनट में डिलीवरी।\n\nधन्यवाद! 🙏`,
    ta: `🍎 *FreshBazaar ஆர்டர் உறுதிப்படுத்தப்பட்டது!*\n\nவணக்கம் ${data.customerName}! 🎉\n\nஆர்டர் ID: ${data.orderId}\nமொத்தம்: ₹${data.amount}\n\nநன்றி! 🙏`,
  }),
  payment_success: (data) => ({
    en: `✅ *Payment Received - FreshBazaar*\n\nHello ${data.customerName}!\n\n💳 Payment of *₹${data.amount}* received successfully!\n\n📦 Order ID: ${data.orderId}\n\nYour fresh fruits are being prepared! 🍓🍊🥭`,
    hi: `✅ *भुगतान प्राप्त - FreshBazaar*\n\nनमस्ते ${data.customerName}!\n\n💳 *₹${data.amount}* का भुगतान सफलतापूर्वक प्राप्त हुआ!\n\n📦 ऑर्डर ID: ${data.orderId}\n\nआपके फल तैयार किए जा रहे हैं! 🍓🍊🥭`,
    ta: `✅ *பணம் பெறப்பட்டது - FreshBazaar*\n\n₹${data.amount} பணம் பெறப்பட்டது!\nஆர்டர் ID: ${data.orderId}`,
  }),
  status_update: (data) => {
    const statusEmoji = {
      'Preparing': '👨‍🍳', 'Packed': '📦', 'Out for Delivery': '🚴', 'Delivered': '✅', 'Cancelled': '❌',
    };
    const emoji = statusEmoji[data.status] || '📱';
    return {
      en: `${emoji} *Order Update - FreshBazaar*\n\nHello ${data.customerName}!\n\n🆔 Order ID: ${data.orderId}\n📊 Status: *${data.status}*\n\n${data.status === 'Delivered' ? '🎉 Your order has been delivered! Enjoy your fresh fruits!' : data.status === 'Out for Delivery' ? '🏃 Our delivery partner is on the way! Please be available.' : `Your order is now being ${data.status.toLowerCase()}.`}`,
      hi: `${emoji} *ऑर्डर अपडेट - FreshBazaar*\n\nनमस्ते ${data.customerName}!\n\nऑर्डर ID: ${data.orderId}\nस्थिति: *${data.status}*`,
      ta: `${emoji} *ஆர்டர் புதுப்பிப்பு*\n\nஆர்டர் ID: ${data.orderId}\nநிலை: *${data.status}*`,
    };
  },
};

async function sendWhatsApp({ phone, type, orderId, amount, customerName, status, language = 'en' }) {
  // Format phone number
  const formattedPhone = phone.replace(/\D/g, '');
  const whatsappPhone = formattedPhone.startsWith('91') ? formattedPhone : `91${formattedPhone}`;

  // Get message
  const messageData = { orderId, amount, customerName, status };
  const messages = WHATSAPP_MESSAGES[type]?.(messageData);
  if (!messages) throw new Error(`Unknown message type: ${type}`);
  const message = messages[language] || messages['en'];

  const provider = process.env.WHATSAPP_PROVIDER || 'twilio';

  if (provider === 'twilio') {
    return sendViaTwilio(whatsappPhone, message);
  } else if (provider === 'meta') {
    return sendViaMeta(whatsappPhone, message);
  } else {
    console.log(`📱 [DEMO WhatsApp to +${whatsappPhone}]:\n${message}`);
    return { demo: true, message };
  }
}

async function sendViaTwilio(phone, message) {
  if (!process.env.TWILIO_ACCOUNT_SID || process.env.TWILIO_ACCOUNT_SID.includes('xxxx')) {
    console.log(`📱 [Twilio DEMO] WhatsApp to +${phone}:\n${message}`);
    return { demo: true };
  }
  const twilio = require('twilio');
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  return await client.messages.create({
    from: process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886',
    to: `whatsapp:+${phone}`,
    body: message,
  });
}

async function sendViaMeta(phone, message) {
  if (!process.env.META_WHATSAPP_TOKEN || process.env.META_WHATSAPP_TOKEN.includes('your_')) {
    console.log(`📱 [Meta DEMO] WhatsApp to +${phone}:\n${message}`);
    return { demo: true };
  }
  const fetch = require('node-fetch');
  const version = process.env.META_WHATSAPP_API_VERSION || 'v18.0';
  const phoneNumberId = process.env.META_PHONE_NUMBER_ID;
  const response = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.META_WHATSAPP_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: phone,
      type: 'text',
      text: { body: message },
    }),
  });
  return await response.json();
}

module.exports = { sendWhatsApp };
