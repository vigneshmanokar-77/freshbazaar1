// ============================================
// FreshBazaar - Main Server Entry Point
// ============================================
require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();
const server = http.createServer(app);

// ── Socket.io Setup ──────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Make io available globally for routes
app.set('io', io);

// ── Security & Middleware ────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(morgan('dev'));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Database Connection ──────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/freshbazaar', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ MongoDB Connected:', mongoose.connection.host);
  // Seed initial data
  await seedInitialData();
})
.catch(err => {
  console.error('❌ MongoDB Connection Error:', err.message);
  process.exit(1);
});

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/whatsapp', require('./routes/whatsapp'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🍉 FreshBazaar API is running!',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found.' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ── Socket.io Events ─────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  // Join order tracking room
  socket.on('trackOrder', (orderId) => {
    socket.join(`order_${orderId}`);
    console.log(`📦 Client tracking order: ${orderId}`);
  });

  // Admin joins admin room
  socket.on('joinAdmin', (adminToken) => {
    socket.join('admin_room');
    console.log('👑 Admin joined admin room');
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Socket disconnected: ${socket.id}`);
  });
});

// ── Seed Initial Data ─────────────────────────────────────────────────────────
async function seedInitialData() {
  const Product = require('./models/Product');
  const User = require('./models/User');
  const bcrypt = require('bcryptjs');

  // Seed admin user
  const adminExists = await User.findOne({ role: 'admin' });
  if (!adminExists) {
    const hashedPwd = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123456', 10);
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL || 'admin@freshbazaar.com',
      password: hashedPwd,
      phone: '9999999999',
      role: 'admin',
    });
    console.log('👑 Admin user created:', process.env.ADMIN_EMAIL || 'admin@freshbazaar.com');
  }

  // Seed products
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(SEED_PRODUCTS);
    console.log('🍎 Seeded', SEED_PRODUCTS.length, 'fruit products');
  }
}

const SEED_PRODUCTS = [
  // Daily Fruits
  { name: 'Fresh Bananas', nameHindi: 'केला', nameTamil: 'வாழைப்பழம்', category: 'daily', price: 60, unit: '1 dozen', stock: 100, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400', description: 'Farm-fresh organic bananas, naturally ripened', rating: 4.5, isFeatured: true, discount: 0 },
  { name: 'Red Apples', nameHindi: 'सेब', nameTamil: 'ஆப்பிள்', category: 'daily', price: 180, unit: '1 kg', stock: 80, image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400', description: 'Crispy Shimla apples, rich in antioxidants', rating: 4.7, isFeatured: true, discount: 10 },
  { name: 'Sweet Oranges', nameHindi: 'संतरा', nameTamil: 'ஆரஞ்சு', category: 'daily', price: 120, unit: '1 kg', stock: 90, image: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400', description: 'Juicy Nagpur oranges, high Vitamin C', rating: 4.6, isFeatured: false, discount: 0 },
  { name: 'Fresh Grapes', nameHindi: 'अंगूर', nameTamil: 'திராட்சை', category: 'daily', price: 150, unit: '500 g', stock: 60, image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400', description: 'Seedless green grapes, sweet & crunchy', rating: 4.4, isFeatured: true, discount: 5 },
  { name: 'Papaya', nameHindi: 'पपीता', nameTamil: 'பப்பாளி', category: 'daily', price: 80, unit: '1 pc (~800g)', stock: 50, image: 'https://images.unsplash.com/photo-1526318472351-c75fcf070305?w=400', description: 'Ripe papaya, excellent for digestion', rating: 4.3, isFeatured: false, discount: 0 },
  { name: 'Guava', nameHindi: 'अमरूद', nameTamil: 'கொய்யா', category: 'daily', price: 90, unit: '1 kg', stock: 70, image: 'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?w=400', description: 'Crunchy Allahabad guavas, rich in Vitamin C', rating: 4.5, isFeatured: false, discount: 0 },

  // Seasonal Fruits
  { name: 'Alphonso Mangoes', nameHindi: 'आम', nameTamil: 'மாம்பழம்', category: 'seasonal', price: 350, unit: '1 kg', stock: 40, image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400', description: 'King of fruits - Ratnagiri Alphonso, premium quality', rating: 4.9, isFeatured: true, discount: 0 },
  { name: 'Watermelon', nameHindi: 'तरबूज', nameTamil: 'தர்பூசணி', category: 'seasonal', price: 40, unit: 'per kg', stock: 30, image: 'https://images.unsplash.com/photo-1563114773-84221bd62daa?w=400', description: 'Sweet seedless watermelon, summer special', rating: 4.6, isFeatured: true, discount: 15 },
  { name: 'Strawberries', nameHindi: 'स्ट्रॉबेरी', nameTamil: 'ஸ்ட்ராபெரி', category: 'seasonal', price: 200, unit: '250 g', stock: 35, image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400', description: 'Fresh Mahabaleshwar strawberries, sweet & tangy', rating: 4.8, isFeatured: true, discount: 0 },
  { name: 'Litchi', nameHindi: 'लीची', nameTamil: 'லிச்சி', category: 'seasonal', price: 180, unit: '500 g', stock: 25, image: 'https://images.unsplash.com/photo-1529189101722-8b6a6b75c6e5?w=400', description: 'Juicy Bihar litchis, sweet summer treat', rating: 4.7, isFeatured: false, discount: 0 },
  { name: 'Jamun', nameHindi: 'जामुन', nameTamil: 'நாவல் பழம்', category: 'seasonal', price: 160, unit: '500 g', stock: 20, image: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=400', description: 'Fresh jamun, great for blood sugar management', rating: 4.4, isFeatured: false, discount: 0 },

  // Exotic Fruits
  { name: 'Dragon Fruit', nameHindi: 'ड्रैगन फ्रूट', nameTamil: 'டிராகன் பழம்', category: 'exotic', price: 280, unit: '1 pc (~400g)', stock: 20, image: 'https://images.unsplash.com/photo-1527325678964-54921661f888?w=400', description: 'Vibrant pink dragon fruit, superfood rich in nutrients', rating: 4.6, isFeatured: true, discount: 0 },
  { name: 'Avocado', nameHindi: 'एवोकाडो', nameTamil: 'வெண்ணெய் பழம்', category: 'exotic', price: 250, unit: '2 pcs', stock: 25, image: 'https://images.unsplash.com/photo-1589927986089-35812388d1f4?w=400', description: 'Creamy Hass avocados, healthy fats & protein', rating: 4.7, isFeatured: false, discount: 0 },
  { name: 'Kiwi', nameHindi: 'कीवी', nameTamil: 'கிவி', category: 'exotic', price: 220, unit: '6 pcs', stock: 30, image: 'https://images.unsplash.com/photo-1616684000067-36952fde56ec?w=400', description: 'Imported New Zealand kiwis, tangy & nutritious', rating: 4.5, isFeatured: true, discount: 10 },
  { name: 'Blueberries', nameHindi: 'ब्लूबेरी', nameTamil: 'ப்ளூபெர்ரி', category: 'exotic', price: 400, unit: '125 g', stock: 15, image: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=400', description: 'Premium imported blueberries, antioxidant powerhouse', rating: 4.8, isFeatured: false, discount: 0 },
  { name: 'Passion Fruit', nameHindi: 'पैशन फ्रूट', nameTamil: 'பாஷன் பழம்', category: 'exotic', price: 320, unit: '500 g', stock: 18, image: 'https://images.unsplash.com/photo-1604495772376-9657b4a78b9b?w=400', description: 'Tropical passion fruit, aromatic and flavorful', rating: 4.6, isFeatured: false, discount: 5 },
];

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 FreshBazaar Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 API: http://localhost:${PORT}/api/health\n`);
});

module.exports = { app, io };
