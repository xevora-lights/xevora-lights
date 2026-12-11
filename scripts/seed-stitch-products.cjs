const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve(__dirname, '..', 'sqlite.db');
const db = new Database(dbPath);

console.log('Seeding Stitch products in sqlite.db...');

// Retire the old 10W RGB model if an older seed created it: Xevora sells one product
db.prepare("UPDATE products SET is_active = 0, is_featured = 0 WHERE name LIKE '%10W RGB%'").run();

// QuadBeam Pro (the only product)
const existing30W = db.prepare("SELECT id FROM products WHERE name = 'Xevora QuadBeam Pro' OR name LIKE '%PRO 30W%' OR name LIKE '%30W PRO%' OR name LIKE '%Pro 30W%'").get();
let id30W;
if (existing30W) {
  id30W = existing30W.id;
  db.prepare(`
    UPDATE products SET
      name = 'Xevora QuadBeam Pro',
      description = 'Flagship 30W high-output optical spotlight projector with 4,800 LUX intensity, active ultra-quiet hydro-bearing cooling, CRI 98+ cinema fidelity, and 20 GOBO patterns.',
      base_price = 10999,
      sale_price = 7499,
      avg_rating = 4.9,
      num_reviews = 341,
      images = ?,
      category = 'QuadBeam Pro Series',
      tags = 'quadbeam pro, 30w spotlight, gobo projector, flagship cinema, studio keylight',
      is_featured = 1,
      is_active = 1
    WHERE id = ?
  `).run(JSON.stringify({ Default: ['/images/landing/product-30w-pro.jpg', '/images/landing/beam-power-30w.jpg'] }), id30W);
  console.log('Updated 30W PRO Product ID:', id30W);
} else {
  const insert30W = db.prepare(`
    INSERT INTO products (name, description, base_price, sale_price, avg_rating, num_reviews, images, category, tags, is_featured, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
  `).run(
    'Xevora QuadBeam Pro',
    'Flagship 30W high-output optical spotlight projector with 4,800 LUX intensity, active ultra-quiet hydro-bearing cooling, CRI 98+ cinema fidelity, and 20 GOBO patterns.',
    10999,
    7499,
    4.9,
    341,
    JSON.stringify({ Default: ['/images/landing/product-30w-pro.jpg', '/images/landing/beam-power-30w.jpg'] }),
    'QuadBeam Pro Series',
    'quadbeam pro, 30w spotlight, gobo projector, flagship cinema, studio keylight'
  );
  id30W = insert30W.lastInsertRowid;
  console.log('Inserted 30W PRO Product ID:', id30W);
}

// Ensure variations for 30W
const vars30W = db.prepare("SELECT id FROM product_variations WHERE product_id = ?").all(id30W);
if (vars30W.length === 0) {
  db.prepare(`
    INSERT INTO product_variations (product_id, size, color, mrp, sale_price, stock, sku)
    VALUES (?, 'Studio Pro Edition', 'Matte Stealth Black', 10999, 7499, 140, 'XEV-GFL-30W-PRO')
  `).run(id30W);
}

console.log('Product seeding completed.');
