import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "la-vitrola-history-test-"));
process.env.DB_PATH = path.join(tempDir, "test.db");

const { default: db, initDatabase } = await import("../src/db/database.js");
const { createApp } = await import("../src/app.js");

let server;
let baseUrl;

function seedData() {
  db.exec("DELETE FROM order_items; DELETE FROM orders; DELETE FROM coupons; DELETE FROM products;");
  db.prepare(`
    INSERT INTO products (id, title, artist, description, condition, genre_music, year, featured, price, stock, image_url)
    VALUES (1, 'Abbey Road', 'The Beatles', 'Remastered 180g', 'nuevo', 'Rock', 1969, 1, 45000, 10, '/imagenes/Logo.png')
  `).run();
}

async function createSampleOrder(email = "sofia@ejemplo.com", quantity = 2) {
  const res = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customer: "Sofía Martínez",
      email,
      shipping_method: "Retiro en disquería",
      address: "Retiro en disquería La Vitrola",
      payment_method: "Tarjeta",
      shipping_cost: 0,
      items: [{ productId: 1, quantity }],
    }),
  });
  return res.json();
}

describe("Order history & OpenAPI/Swagger endpoints", () => {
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
    seedData();
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("returns order detail by code with historical unit_price even after product price changes", async () => {
    const created = await createSampleOrder("sofia@ejemplo.com", 2);

    // Mutate catalog price after purchase to verify historical order immutability
    db.prepare("UPDATE products SET price = 99999 WHERE id = 1").run();

    const res = await fetch(`${baseUrl}/api/orders/${created.code.toLowerCase()}`);
    const order = await res.json();

    assert.equal(res.status, 200);
    assert.equal(order.code, created.code);
    assert.equal(order.subtotal, 90000);
    assert.equal(order.total, 90000);
    assert.equal(order.items.length, 1);
    assert.equal(order.items[0].title, "Abbey Road");
    assert.equal(order.items[0].unit_price, 45000);
    assert.equal(order.items[0].subtotal, 90000);
  });

  it("returns 404 for unknown order code", async () => {
    const res = await fetch(`${baseUrl}/api/orders/VIT-000000`);
    assert.equal(res.status, 404);
  });

  it("lists customer order history by email and rejects missing email", async () => {
    const missing = await fetch(`${baseUrl}/api/orders`);
    assert.equal(missing.status, 400);

    const first = await createSampleOrder("sofia@ejemplo.com", 1);
    const second = await createSampleOrder("sofia@ejemplo.com", 2);
    await createSampleOrder("otro@ejemplo.com", 1);

    const res = await fetch(`${baseUrl}/api/orders?email=SOFIA@EJEMPLO.COM`);
    const orders = await res.json();

    assert.equal(res.status, 200);
    assert.equal(orders.length, 2);
    assert.equal(orders[0].code, second.code);
    assert.equal(orders[1].code, first.code);
  });

  it("serves OpenAPI 3.0.3 JSON spec and Swagger UI HTML", async () => {
    const jsonRes = await fetch(`${baseUrl}/api/docs.json`);
    const spec = await jsonRes.json();

    assert.equal(jsonRes.status, 200);
    assert.equal(spec.openapi, "3.0.3");
    assert.ok(spec.paths["/api/products"]);
    assert.ok(spec.paths["/api/coupons/validate"]);
    assert.ok(spec.paths["/api/orders"]);
    assert.ok(spec.paths["/api/orders/{code}"]);

    const htmlRes = await fetch(`${baseUrl}/api/docs`);
    const html = await htmlRes.text();
    assert.equal(htmlRes.status, 200);
    assert.match(html, /SwaggerUIBundle/);
  });
});
