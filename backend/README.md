# 🌟 Maeven Fine Jewellery — Setup Guide

## What's included

```
maeven/
├── server/
│   ├── index.js              ← Express server entry point
│   ├── middleware/
│   │   └── auth.js           ← JWT authentication guard
│   ├── routes/
│   │   ├── auth.js           ← Login / token verify
│   │   └── products.js       ← Full product CRUD + image upload
│   └── db/
│       ├── connection.js     ← PostgreSQL pool
│       ├── setup.js          ← Creates tables + admin account
│       └── seed.js           ← Adds 8 sample products
├── admin/
│   └── index.html            ← Admin dashboard (login + manage products)
├── public/
│   ├── index.html            ← Customer storefront (fetches live from API)
│   └── uploads/              ← Product images stored here
├── package.json
└── .env.example
```

---

## Step 1 — Prerequisites

Install these if you don't have them:

- **Node.js** (v18 or newer): https://nodejs.org
- **PostgreSQL** (v14 or newer): https://www.postgresql.org/download

Verify:
```bash
node --version    # should print v18+
psql --version    # should print 14+
```

---

## Step 2 — Create the database

Open a terminal and run:

```bash
psql -U postgres
```

Then inside psql:

```sql
CREATE DATABASE maeven_db;
\q
```

---

## Step 3 — Configure environment

Copy the example env file:

```bash
cp .env.example .env
```

Open `.env` and fill in your details:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=maeven_db
DB_USER=postgres
DB_PASSWORD=your_actual_postgres_password

JWT_SECRET=pick_any_long_random_string_here_minimum_32_chars

ADMIN_EMAIL=admin@maeven.ng
ADMIN_PASSWORD=YourSecurePassword123!

PORT=3000
```

---

## Step 4 — Install dependencies

```bash
npm install
```

---

## Step 5 — Set up the database tables

```bash
npm run setup-db
```

You should see:
```
✅ Database tables created
✅ Admin account: admin@maeven.ng
```

---

## Step 6 — Add sample products (optional)

```bash
npm run seed
```

This adds 8 sample products (Soleil Ring, Lumière Pendant, etc.)

---

## Step 7 — Start the server

```bash
npm run dev        # development (auto-restarts on changes)
# or
npm start          # production
```

You'll see:
```
🌟 Maeven API running at http://localhost:3000
📦 Products API:  http://localhost:3000/api/products
🔐 Admin panel:   http://localhost:3000/admin
🛍️  Storefront:    http://localhost:3000
```

---

## Using the Admin Dashboard

1. Visit: **http://localhost:3000/admin**
2. Log in with the email + password from your `.env`
3. You'll see the product dashboard with stats

### Adding a product
- Click **+ Add Product**
- Fill in: Name, Material, Price, Category
- Upload an image (JPG/PNG/WEBP, max 5MB)
- Choose a badge (New, Bestseller, Limited, Sale) — optional
- Click **Save Product**
- It appears on the storefront immediately ✓

### Editing a product
- Find the product in the table
- Click **Edit**
- Change anything, re-upload image if needed
- Click **Save Product** ✓

### Hiding a product (without deleting)
- Click **Hide** next to any product
- It disappears from the storefront but stays in the database
- Click **Show** to bring it back ✓

### Deleting a product
- Click **Delete**
- Confirm the popup
- Product and its image file are permanently removed ✓

---

## API Reference

All admin routes require: `Authorization: Bearer <token>`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | Public | Log in, returns JWT token |
| GET | `/api/auth/verify` | Admin | Check token validity |
| GET | `/api/products` | Public | List all in-stock products |
| GET | `/api/products?category=Rings` | Public | Filter by category |
| GET | `/api/products/:id` | Public | Get single product |
| POST | `/api/products` | Admin | Add product (multipart/form-data) |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product + image |

---

## Deploying to production

### Option A — Railway (easiest, free tier available)
1. Push your code to GitHub
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Add a PostgreSQL plugin
4. Set your environment variables in Railway's dashboard
5. Railway gives you a live URL automatically

### Option B — VPS (DigitalOcean, Vultr, etc.)
1. Install Node.js and PostgreSQL on your server
2. Copy your files via SFTP or Git
3. Use **PM2** to keep the server running:
   ```bash
   npm install -g pm2
   pm2 start server/index.js --name maeven
   pm2 save && pm2 startup
   ```
4. Use **Nginx** as a reverse proxy on port 80/443

### Option C — Vercel/Render (for the API only)
- Deploy the backend to Render.com (free Node.js hosting)
- Use Render's managed PostgreSQL
- Update `API_URL` in `public/index.html` and `admin/index.html` to your live URL

---

## WhatsApp number

In `public/index.html`, find this line and replace with the vendor's number:

```js
const VENDOR_WHATSAPP = '2348012345678';
// Format: country code + number, no +, no spaces
// Nigeria example: 2348012345678
```

---

## Uploading real product images

When you add/edit a product in the admin dashboard, you can upload an image.
- Images are saved to `/public/uploads/`
- They're served at `http://localhost:3000/uploads/filename.jpg`
- For production, consider moving to **Cloudinary** or **AWS S3** for persistent storage

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `ECONNREFUSED` on DB | PostgreSQL isn't running. Start it: `sudo service postgresql start` |
| `relation does not exist` | Run `npm run setup-db` first |
| Login fails in admin | Check ADMIN_EMAIL and ADMIN_PASSWORD in `.env` match what you used in setup |
| Images not loading | Check `public/uploads/` folder exists and has write permissions |
| Port 3000 in use | Change `PORT=3001` in `.env` |
