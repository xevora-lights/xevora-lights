import { client } from "@/db";

// product_reviews was created with user_id and order_id NOT NULL (reviews only
// from signed-in buyers). Website reviews can come from anyone, so those columns
// become optional and the table gains author_name, author_email and is_verified.
// SQLite can't drop NOT NULL in place, so the table is rebuilt once, atomically.
let ready: Promise<void> | null = null;

async function upgrade() {
  const info = await client.execute("PRAGMA table_info(product_reviews)");
  if (!info.rows.length) {
    await client.execute(`CREATE TABLE IF NOT EXISTS product_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
      author_name TEXT,
      author_email TEXT,
      is_verified INTEGER NOT NULL DEFAULT 0,
      rating INTEGER NOT NULL DEFAULT 5,
      title TEXT NOT NULL,
      comment TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`);
    return;
  }
  const cols = new Map(info.rows.map((r) => [String(r.name), Number(r.notnull)]));
  if (cols.has("author_name") && cols.get("user_id") === 0) return;

  // Existing rows came from signed-in buyers with a delivered order: verified.
  await client.batch(
    [
      "DROP TABLE IF EXISTS product_reviews_new",
      `CREATE TABLE product_reviews_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
        author_name TEXT,
        author_email TEXT,
        is_verified INTEGER NOT NULL DEFAULT 0,
        rating INTEGER NOT NULL DEFAULT 5,
        title TEXT NOT NULL,
        comment TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      `INSERT INTO product_reviews_new (id, product_id, user_id, order_id, is_verified, rating, title, comment, status, created_at, updated_at)
        SELECT id, product_id, user_id, order_id, 1, rating, title, comment, status,
               COALESCE(created_at, datetime('now')), COALESCE(updated_at, created_at, datetime('now'))
        FROM product_reviews`,
      "DROP TABLE product_reviews",
      "ALTER TABLE product_reviews_new RENAME TO product_reviews",
    ],
    "write"
  );
  console.log("[Reviews] product_reviews table upgraded for website reviews.");
}

/** Makes sure product_reviews accepts website reviews. Safe to call on every request. */
export function ensureReviewSchema(): Promise<void> {
  if (!ready) {
    ready = upgrade().catch((error) => {
      ready = null; // try again on the next request
      console.error("[Reviews] Schema upgrade failed:", error);
    });
  }
  return ready;
}

/** Average rating and count of approved reviews, per product. */
export async function getReviewStats(): Promise<Map<number, { avgRating: number; numReviews: number }>> {
  await ensureReviewSchema();
  const res = await client.execute(
    "SELECT product_id, COUNT(*) AS n, AVG(rating) AS avg FROM product_reviews WHERE status = 'approved' GROUP BY product_id"
  );
  return new Map(
    res.rows.map((r) => [Number(r.product_id), { numReviews: Number(r.n), avgRating: Number(Number(r.avg).toFixed(1)) }])
  );
}
