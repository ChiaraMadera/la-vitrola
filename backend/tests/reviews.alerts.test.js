import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "la-vitrola-reviews-alerts-test-"));
process.env.DB_PATH = path.join(tempDir, "test.db");

const { default: db, initDatabase } = await import("../src/db/database.js");
const { createApp } = await import("../src/app.js");

let server;
let baseUrl;

function seedProducts() {
  db.exec("DELETE FROM reviews; DELETE FROM stock_alerts; DELETE FROM order_items; DELETE FROM orders; DELETE FROM products;");
  const insert = db.prepare(`
    INSERT INTO products (id, title, artist, description, condition, genre_music, year, featured, price, stock, image_url)
    VALUES (@id, @title, @artist, @description, @condition, @genre_music, @year, @featured, @price, @stock, @image_url)
  `);

  insert.run({
    id: 1,
    title: "Abbey Road",
    artist: "The Beatles",
    description: "Classic 1969",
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
    description: "Prog rock",
    condition: "vintage",
    genre_music: "Progressive Rock",
    year: 1973,
    featured: 1,
    price: 48000,
    stock: 0,
    image_url: "",
  });
}

describe("Stock alerts & product reviews integration tests", () => {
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
    seedProducts();
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("registers a stock alert for out-of-stock vinyl and deduplicates repeat requests", async () => {
    const inStockRes = await fetch(`${baseUrl}/api/products/1/stock-alert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "fan@ejemplo.com" }),
    });
    assert.equal(inStockRes.status, 400);

    const createdRes = await fetch(`${baseUrl}/api/products/2/stock-alert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "fan@ejemplo.com" }),
    });
    assert.equal(createdRes.status, 201);

    const duplicateRes = await fetch(`${baseUrl}/api/products/2/stock-alert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "FAN@EJEMPLO.COM" }),
    });
    assert.equal(duplicateRes.status, 200);
  });

  it("creates product reviews and exposes rating_avg and reviews_count on GET /api/products/:id", async () => {
    const badRes = await fetch(`${baseUrl}/api/products/1/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "Ana", rating: 7, comment: "Genial" }),
    });
    assert.equal(badRes.status, 400);

    const r1 = await fetch(`${baseUrl}/api/products/1/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "Ana", rating: 5, comment: "Sonido impecable" }),
    });
    assert.equal(r1.status, 201);

    const r2 = await fetch(`${baseUrl}/api/products/1/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "Luis", rating: 4, comment: "Muy buena edición" }),
    });
    assert.equal(r2.status, 201);

    const listRes = await fetch(`${baseUrl}/api/products/1/reviews`);
    const listBody = await listRes.json();
    assert.equal(listRes.status, 200);
    assert.equal(listBody.summary.count, 2);
    assert.equal(listBody.summary.average, 4.5);

    const prodRes = await fetch(`${baseUrl}/api/products/1`);
    const prodBody = await prodRes.json();
    assert.equal(prodBody.reviews_count, 2);
    assert.equal(prodBody.rating_avg, 4.5);
  });
});
