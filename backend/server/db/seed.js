require('dotenv').config();
const pool = require('./connection');

const products = [
  { name: 'The Soleil Ring',       material: '18k Gold · Diamond',            price: 485000, category: 'Rings',     badge: 'New',        sort_order: 0 },
  { name: 'Lumière Pendant',       material: '18k White Gold · Sapphire',     price: 620000, category: 'Necklaces', badge: 'Bestseller', sort_order: 1 },
  { name: 'Étoile Drops',          material: '22k Gold · Pearl',              price: 310000, category: 'Earrings',  badge: null,         sort_order: 2 },
  { name: 'Aura Bangle',           material: '18k Gold · Multi-gem',          price: 780000, category: 'Bangles',   badge: 'Limited',    sort_order: 3 },
  { name: 'Rose Oval Ring',        material: '18k Gold · Rose Quartz',        price: 395000, category: 'Rings',     badge: null,         sort_order: 4 },
  { name: 'Pearl Strand Necklace', material: '18k Gold · Freshwater Pearl',   price: 540000, category: 'Necklaces', badge: null,         sort_order: 5 },
  { name: 'Azure Triangle Studs',  material: '14k White Gold · Aquamarine',   price: 265000, category: 'Earrings',  badge: 'New',        sort_order: 6 },
  { name: 'Eternity Band',         material: '18k Gold · Diamond · Sapphire', price: 920000, category: 'Rings',     badge: null,         sort_order: 7 },
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log('Seeding products...');
    for (const p of products) {
      await client.query(
        'INSERT INTO products (name, material, price, category, badge, sort_order) VALUES ($1,$2,$3,$4,$5,$6)',
        [p.name, p.material, p.price, p.category, p.badge, p.sort_order]
      );
      console.log('  added: ' + p.name);
    }
    console.log('Done! Start the server with: npm run dev');
  } catch (err) {
    console.error('Seed failed:', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}
seed();
