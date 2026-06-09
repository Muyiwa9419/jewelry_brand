require('dotenv').config();
const pool = require('./connection');
const bcrypt = require('bcryptjs');

async function setup() {
  const client = await pool.connect();
  try {
    console.log('🔧 Setting up database...');

    await client.query(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id         SERIAL PRIMARY KEY,
        email      VARCHAR(255) UNIQUE NOT NULL,
        password   VARCHAR(255) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name       VARCHAR(255) NOT NULL,
        material   VARCHAR(255) NOT NULL,
        price      INTEGER NOT NULL,
        category   VARCHAR(100) NOT NULL CHECK (category IN ('Rings','Necklaces','Earrings','Bangles')),
        badge      VARCHAR(50) DEFAULT NULL,
        image_url  VARCHAR(500) DEFAULT NULL,
        in_stock   BOOLEAN DEFAULT TRUE,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE OR REPLACE FUNCTION update_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
      $$ LANGUAGE plpgsql;
    `);

    await client.query(`
      DROP TRIGGER IF EXISTS set_updated_at ON products;
      CREATE TRIGGER set_updated_at
        BEFORE UPDATE ON products
        FOR EACH ROW EXECUTE FUNCTION update_updated_at();
    `);

    // Create admin user
    const email    = process.env.ADMIN_EMAIL    || 'david.muyiwa.31@gmail.com';
    const password = process.env.ADMIN_PASSWORD || 'Muyiwa.31';
    const hash     = await bcrypt.hash(password, 12);

    await client.query(`
      INSERT INTO admin_users (email, password)
      VALUES ($1, $2)
      ON CONFLICT (email) DO NOTHING;
    `, [email, hash]);

    console.log('✅ Tables created.');
    console.log(`✅ Admin user ready: ${email}`);
    console.log('\n🚀 Run "npm run seed" to add sample products.');
  } catch (err) {
    console.error('❌ Setup failed:', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

setup();
