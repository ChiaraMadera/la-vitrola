import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "la-vitrola-test-"));
process.env.DB_PATH = path.join(tempDir, "test.db");
process.env.ADMIN_KEY = "test-admin-key";

const { default: db, initDatabase } = await import("../src/db/database.js");
const { createApp } = await import("../src/app.js");

let server;
let baseUrl;

function seedTestProducts() {
  db.exec("DELETE FROM order_items; DELETE FROM orders; DELETE FROM products;");
  const insert = db.prepare(`
    INSERT INTO products (id, title, artist, description, condition, genre_music, year, featured, price, stock, image_url)
    VALUES (@id, @title, @artist, @description, @condition, @genre_music, @year, @featured, @price, @stock, @image_url)
  `);

  insert.run({
    id: 1,
    title: "Abbey Road",
    artist: "The Beatles",
    description: "Remastered 180g vinyl edition.",
    condition: "nuevo",
    genre_music: "Rock",
    year: 1969,
    featured: 1,
    price: 45000,
    stock: 5,
    image_url: "",
  });

  insert.run({
    id: 2,
    title: "The Dark Side of the Moon",
    artist: "Pink Floyd",
    description: "Classic progressive rock album on vinyl.",
    condition: "vintage",
    genre_music: "Progressive Rock",
    year: 1973,
    featured: 1,
    price: 48000,
    stock: 2,
    image_url: "",
  });
}

function buildOrderPayload(overrides = {}) {
  return {
    customer: "Sofía Martínez",
    email: "sofia@ejemplo.com",
    shipping_method: "Envío a domicilio",
    address: "Av. Corrientes 1240, CABA",
    payment_method: "Tarjeta",
    discount: 0,
    shipping_cost: 3000,
    items: [{ productId: 1, quantity: 2 }],
    ...overrides,
  };
}

async function postOrder(payload) {
  const response = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe("Orders API integration tests", () => {
  before(async () => {
    initDatabase();
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  beforeEach(() => {
    seedTestProducts();
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("GET /api/health responds 200 ok", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(body, { status: "ok" });
  });

  it("creates an order, persists order_items, and decrements product stock", async () => {
    const { status, body } = await postOrder(
      buildOrderPayload({
        payment_method: "Transferencia Bancaria",
        shipping_cost: 3000,
        items: [{ productId: 1, quantity: 2 }],
      })
    );

    assert.equal(status, 201);
    assert.match(body.code, /^VIT-[0-9A-F]{6}$/);
    assert.equal(body.subtotal, 90000);
    assert.equal(body.discount, 9000);
    assert.equal(body.total, 84000);

    const product = db.prepare("SELECT stock FROM products WHERE id = 1").get();
    assert.equal(product.stock, 3);

    const savedOrder = db.prepare("SELECT * FROM orders WHERE id = ?").get(body.order_id);
    assert.equal(savedOrder.code, body.code);
    assert.equal(savedOrder.discount, 9000);
    assert.equal(savedOrder.total, 84000);

    const savedItems = db
      .prepare("SELECT product_id, quantity, unit_price FROM order_items WHERE order_id = ?")
      .all(body.order_id);
    assert.deepEqual(savedItems, [{ product_id: 1, quantity: 2, unit_price: 45000 }]);
  });

  it("ignores client-tampered discount when no valid coupon or transfer discount applies", async () => {
    const { status, body } = await postOrder(
      buildOrderPayload({
        payment_method: "Tarjeta",
        discount: 999999,
        shipping_cost: 3000,
        items: [{ productId: 1, quantity: 2 }],
      })
    );

    assert.equal(status, 201);
    assert.equal(body.discount, 0);
    assert.equal(body.total, 93000);
  });

  it("rolls back the entire transaction when a later item has insufficient stock", async () => {
    const { status, body } = await postOrder(
      buildOrderPayload({
        items: [
          { productId: 1, quantity: 2 },
          { productId: 2, quantity: 5 },
        ],
      })
    );

    assert.equal(status, 400);
    assert.match(body.message, /stock insuficiente/i);

    const product1 = db.prepare("SELECT stock FROM products WHERE id = 1").get();
    const product2 = db.prepare("SELECT stock FROM products WHERE id = 2").get();
    const orderCount = db.prepare("SELECT COUNT(*) AS count FROM orders").get().count;
    const itemCount = db.prepare("SELECT COUNT(*) AS count FROM order_items").get().count;

    assert.equal(product1.stock, 5);
    assert.equal(product2.stock, 2);
    assert.equal(orderCount, 0);
    assert.equal(itemCount, 0);
  });

  it("rejects duplicate productId entries whose combined quantity exceeds stock with 400 (not 500)", async () => {
    const { status, body } = await postOrder(
      buildOrderPayload({
        items: [
          { productId: 1, quantity: 3 },
          { productId: 1, quantity: 3 },
        ],
      })
    );

    assert.equal(status, 400);
    assert.match(body.message, /stock insuficiente/i);

    const product1 = db.prepare("SELECT stock FROM products WHERE id = 1").get();
    const orderCount = db.prepare("SELECT COUNT(*) AS count FROM orders").get().count;
    assert.equal(product1.stock, 5);
    assert.equal(orderCount, 0);
  });

  it("consolidates duplicate productId entries when combined quantity fits in stock", async () => {
    const { status, body } = await postOrder(
      buildOrderPayload({
        shipping_cost: 0,
        items: [
          { productId: 1, quantity: 2 },
          { productId: 1, quantity: 1 },
        ],
      })
    );

    assert.equal(status, 201);
    assert.equal(body.total, 135000);

    const product1 = db.prepare("SELECT stock FROM products WHERE id = 1").get();
    assert.equal(product1.stock, 2);

    const savedItems = db
      .prepare("SELECT product_id, quantity, unit_price FROM order_items WHERE order_id = ?")
      .all(body.order_id);
    assert.deepEqual(savedItems, [{ product_id: 1, quantity: 3, unit_price: 45000 }]);
  });

  it("rejects non-numeric (NaN) or negative shipping_cost with 400", async () => {
    const nanShipping = await postOrder(buildOrderPayload({ shipping_cost: "free" }));
    assert.equal(nanShipping.status, 400);

    const negativeShipping = await postOrder(buildOrderPayload({ shipping_cost: -100 }));
    assert.equal(negativeShipping.status, 400);
  });

  it("rejects whitespace-only required customer/shipping fields with 400", async () => {
    const { status } = await postOrder(buildOrderPayload({ customer: "   " }));
    assert.equal(status, 400);
  });

  it("returns 404 and rolls back when any item references a non-existent product", async () => {
    const { status } = await postOrder(
      buildOrderPayload({
        items: [
          { productId: 1, quantity: 1 },
          { productId: 999, quantity: 1 },
        ],
      })
    );

    assert.equal(status, 404);
    const product1 = db.prepare("SELECT stock FROM products WHERE id = 1").get();
    assert.equal(product1.stock, 5);
  });
});
