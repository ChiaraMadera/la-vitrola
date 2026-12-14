import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const dbPath = process.env.DB_PATH || "./data/store.db";
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      description TEXT NOT NULL,
      condition TEXT NOT NULL CHECK (condition IN ('vintage', 'nuevo')),
      genre_music TEXT NOT NULL,
      year INTEGER NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)), 
      price REAL NOT NULL CHECK (price >= 0),
      stock INTEGER NOT NULL CHECK (stock >= 0),
      image_url TEXT
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      customer TEXT NOT NULL,
      email TEXT NOT NULL,
      shipping_method TEXT NOT NULL,
      address TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      coupon_code TEXT,
      discount REAL NOT NULL DEFAULT 0 CHECK (discount >= 0),
      shipping_cost REAL NOT NULL DEFAULT 0 CHECK (shipping_cost >= 0),
      total REAL NOT NULL CHECK (total >= 0)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      unit_price REAL NOT NULL CHECK (unit_price >= 0),
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
      discount_value REAL NOT NULL CHECK (discount_value > 0),
      min_subtotal REAL NOT NULL DEFAULT 0 CHECK (min_subtotal >= 0),
      max_uses INTEGER CHECK (max_uses IS NULL OR max_uses > 0),
      used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
      expires_at TEXT,
      active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
    );

    CREATE TABLE IF NOT EXISTS stock_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      email TEXT NOT NULL,
      notified INTEGER NOT NULL DEFAULT 0 CHECK (notified IN (0, 1)),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      author TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE VIEW IF NOT EXISTS products_with_ratings AS
    SELECT
      p.*,
      COUNT(r.id) AS reviews_count,
      COALESCE(ROUND(AVG(r.rating), 1), 0) AS rating_avg
    FROM products p
    LEFT JOIN reviews r ON r.product_id = p.id
    GROUP BY p.id;

  `);

  const orderColumns = db.prepare("PRAGMA table_info(orders)").all();
  if (!orderColumns.some((col) => col.name === "coupon_code")) {
    db.exec("ALTER TABLE orders ADD COLUMN coupon_code TEXT;");
  }
}

export default db;