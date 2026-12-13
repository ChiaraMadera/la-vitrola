import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "la-vitrola-coupons-test-"));
process.env.DB_PATH = path.join(tempDir, "test.db");
process.env.ADMIN_KEY = "test-admin-key";

const { default: db, initDatabase } = await import("../src/db/database.js");
const { createApp } = await import("../src/app.js");

let server;
let baseUrl;

function seedTestData() {
  db.exec("DELETE FROM order_items; DELETE FROM orders; DELETE FROM coupons; DELETE FROM products;");

  db.prepare(`
    INSERT INTO products (id, title, artist, description, condition, genre_music, year, featured, price, stock, image_url)
    VALUES (1, 'Abbey Road', 'The Beatles', 'Remastered 180g', 'nuevo', 'Rock', 1969, 1, 50000, 5, '')
  `).run();

  const insertCoupon = db.prepare(`
    INSERT INTO coupons (code, discount_type, discount_value, min_subtotal, max_uses, used_count, expires_at, active)
    VALUES (@code, @discount_type, @discount_value, @min_subtotal, @max_uses, @used_count, @expires_at, @active)
  `);

  insertCoupon.run({
    code: "VINILO10",
    discount_type: "percent",
    discount_value: 10,
    min_subtotal: 0,
    max_uses: 2,
    used_count: 0,
    expires_at: null,
    active: 1,
  });

  insertCoupon.run({
    code: "MINIMO100",
    discount_type: "fixed",
    discount_value: 15000,
    min_subtotal: 100000,
    max_uses: null,
    used_count: 0,
    expires_at: null,
    active: 1,
  });

  insertCoupon.run({
    code: "VENCIDO",
    discount_type: "percent",
    discount_value: 20,
    min_subtotal: 0,
    max_uses: null,
    used_count: 0,
    expires_at: "2020-01-01T00:00:00.000Z",
    active: 1,
  });

  insertCoupon.run({
    code: "AGOTADO",
    discount_type: "percent",
    discount_value: 10,
    min_subtotal: 0,
    max_uses: 1,
    used_count: 1,
    expires_at: null,
    active: 1,
  });
}

async function postJson(endpoint, payload) {
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return { status: res.status, body: await res.json() };
}

describe("Coupons API & server-side checkout discount integration tests", () => {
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
    seedTestData();
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("validates a valid percent coupon case-insensitively", async () => {
    const { status, body } = await postJson("/api/coupons/validate", {
      code: "  vinilo10 ",
      subtotal: 100000,
    });

    assert.equal(status, 200);
    assert.equal(body.valid, true);
    assert.equal(body.code, "VINILO10");
    assert.equal(body.discount_amount, 10000);
  });

  it("rejects unknown, expired, exhausted, and below-minimum coupons", async () => {
    const missing = await postJson("/api/coupons/validate", { code: "NOEXISTE", subtotal: 50000 });
    assert.equal(missing.status, 404);

    const expired = await postJson("/api/coupons/validate", { code: "VENCIDO", subtotal: 50000 });
    assert.equal(expired.status, 400);

    const exhausted = await postJson("/api/coupons/validate", { code: "AGOTADO", subtotal: 50000 });
    assert.equal(exhausted.status, 400);

    const belowMin = await postJson("/api/coupons/validate", { code: "MINIMO100", subtotal: 50000 });
    assert.equal(belowMin.status, 400);
  });

  it("applies coupon server-side in POST /api/orders and increments used_count", async () => {
    const { status, body } = await postJson("/api/orders", {
      customer: "Sofía Martínez",
      email: "sofia@ejemplo.com",
      shipping_method: "Retiro en disquería",
      address: "Retiro en disquería La Vitrola",
      payment_method: "Tarjeta",
      coupon_code: "vinilo10",
      shipping_cost: 0,
      items: [{ productId: 1, quantity: 2 }],
    });

    assert.equal(status, 201);
    assert.equal(body.coupon_code, "VINILO10");
    assert.equal(body.discount, 10000);
    assert.equal(body.total, 90000);

    const coupon = db.prepare("SELECT used_count FROM coupons WHERE code = 'VINILO10'").get();
    assert.equal(coupon.used_count, 1);

    const savedOrder = db.prepare("SELECT coupon_code, discount, total FROM orders WHERE id = ?").get(body.order_id);
    assert.deepEqual(savedOrder, { coupon_code: "VINILO10", discount: 10000, total: 90000 });
  });

  it("rolls back coupon used_count when order fails due to insufficient stock", async () => {
    const { status } = await postJson("/api/orders", {
      customer: "Sofía Martínez",
      email: "sofia@ejemplo.com",
      shipping_method: "Retiro en disquería",
      address: "Retiro en disquería La Vitrola",
      payment_method: "Tarjeta",
      coupon_code: "VINILO10",
      shipping_cost: 0,
      items: [{ productId: 1, quantity: 99 }],
    });

    assert.equal(status, 400);
    const coupon = db.prepare("SELECT used_count FROM coupons WHERE code = 'VINILO10'").get();
    assert.equal(coupon.used_count, 0);
  });
});
