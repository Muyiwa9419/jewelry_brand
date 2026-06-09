const router      = require('express').Router();
const pool        = require('../db/connection');
const requireAuth = require('../middleware/auth');
const multer      = require('multer');
const path        = require('path');
const fs          = require('fs');

// ── Image upload config ───────────────────────────────
const uploadsDir = process.env.UPLOADS_DIR || './public/uploads';
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename:    (req, file, cb) => {
    const ext  = path.extname(file.originalname).toLowerCase();
    const name = Date.now() + '-' + Math.round(Math.random() * 1e6) + ext;
    cb(null, name);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const ok = /jpeg|jpg|png|webp/.test(file.mimetype);
    cb(ok ? null : new Error('Only JPG/PNG/WEBP allowed'), ok);
  },
});

// ── GET /api/products  (public) ───────────────────────
router.get('/', async (req, res) => {
  try {
    const { category, in_stock } = req.query;
    let q = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category) { params.push(category); q += ` AND category = $${params.length}`; }
    if (in_stock === 'true') q += ' AND in_stock = TRUE';

    q += ' ORDER BY sort_order ASC, created_at DESC';
    const { rows } = await pool.query(q, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/products/:id  (public) ──────────────────
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM products WHERE id=$1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/products  (admin) ───────────────────────
router.post('/', requireAuth, upload.single('image'), async (req, res) => {
  const { name, material, price, category, badge, in_stock, sort_order } = req.body;
  if (!name || !material || !price || !category)
    return res.status(400).json({ error: 'name, material, price, category are required' });

  const image_url = req.file ? `/uploads/${req.file.filename}` : null;
  try {
    const { rows } = await pool.query(
      `INSERT INTO products (name, material, price, category, badge, image_url, in_stock, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [name, material, parseInt(price), category, badge || null,
       image_url, in_stock !== 'false', parseInt(sort_order) || 0]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── PUT /api/products/:id  (admin) ───────────────────
router.put('/:id', requireAuth, upload.single('image'), async (req, res) => {
  const { name, material, price, category, badge, in_stock, sort_order } = req.body;
  try {
    // Get existing to preserve image if not replaced
    const existing = await pool.query('SELECT * FROM products WHERE id=$1', [req.params.id]);
    if (!existing.rows[0]) return res.status(404).json({ error: 'Product not found' });

    const image_url = req.file
      ? `/uploads/${req.file.filename}`
      : (req.body.image_url || existing.rows[0].image_url);

    const { rows } = await pool.query(
      `UPDATE products SET
         name=$1, material=$2, price=$3, category=$4,
         badge=$5, image_url=$6, in_stock=$7, sort_order=$8
       WHERE id=$9 RETURNING *`,
      [
        name       || existing.rows[0].name,
        material   || existing.rows[0].material,
        parseInt(price)      || existing.rows[0].price,
        category   || existing.rows[0].category,
        badge !== undefined ? (badge || null) : existing.rows[0].badge,
        image_url,
        in_stock !== undefined ? in_stock !== 'false' : existing.rows[0].in_stock,
        parseInt(sort_order) >= 0 ? parseInt(sort_order) : existing.rows[0].sort_order,
        req.params.id,
      ]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── DELETE /api/products/:id  (admin) ────────────────
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'DELETE FROM products WHERE id=$1 RETURNING *', [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Product not found' });

    // Delete image file if local
    if (rows[0].image_url && rows[0].image_url.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '../../public', rows[0].image_url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    res.json({ message: 'Deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
