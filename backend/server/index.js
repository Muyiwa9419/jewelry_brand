require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app = express();

// ── Middleware ────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images + admin dashboard + storefront
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));
app.use('/admin',   express.static(path.join(__dirname, '../admin')));
app.use('/', express.static(path.join(__dirname, '../../frontend')));

// ── API Routes ────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));

// ── Health check ─────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// ── Start ─────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🌟 Maeven API running at http://localhost:${PORT}`);
  console.log(`📦 Products API:  http://localhost:${PORT}/api/products`);
  console.log(`🔐 Admin panel:   http://localhost:${PORT}/admin`);
  console.log(`🛍️  Storefront:    http://localhost:${PORT}\n`);
});
