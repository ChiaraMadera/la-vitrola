import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "la-vitrola-products-test-"));
process.env.DB_PATH = path.join(tempDir, "test.db");

const { default: db, initDatabase } = await import("../src/db/database.js");
const { createApp } = await import("../src/app.js");

let server;
let baseUrl;

function seedProducts() {
  db.exec("DELETE FROM order_items; DELETE FROM orders; DELETE FROM products;");
  const insert = db.prepare(`
    INSERT INTO products (id, title, artist, description, condition, genre_music, year, featured, price, stock, image_url)
    VALUES (@id, @title, @artist, @description, @condition, @genre_music, @year, @featured, @price, @stock, @image_url)
  `);

  const rows = [
    { id: 1, title: "Abbey Road", artist: "The Beatles", description: "Classic 1969", condition: "nuevo", genre_music: "Rock", year: 1969, featured: 1, price: 45000, stock: 5, image_url: "" },
    { id: 2, title: "The Dark Side of the Moon", artist: "Pink Floyd", description: "Prog rock", condition: "vintage", genre_music: "Progressive Rock", year: 1973, featured: 1, price: 48000, stock: 0, image_url: "" },
    { id: 3, title: "Clics Modernos", artist: "Charly Garcia", description: "Rock nacional", condition: "nuevo", genre_music: "Rock Nacional", year: 1983, featured: 0, price: 42000, stock: 4, image_url: "" },
    { id: 4, title: "ARIRANG", artist: "BTS", description: "K-Pop 2026", condition: "nuevo", genre_music: "K-Pop", year: 2026, featured: 1, price: 92000, stock: 5, image_url: "" },
    { id: 5, title: "Petal", artist: "Ariana Grande", description: "Pop 2026", condition: "nuevo", genre_music: "Pop", year: 2026, featured: 0, price: 112000, stock: 2, image_url: "" },
    { id: 6, title: "The Romantic", artist: "Bruno Mars", description: "R&B 2026", condition: "vintage", genre_music: "R&B", year: 2026, featured: 0, price: 78500, stock: 3, image_url: "" },
  ];

  for (const row of rows) {
    insert.run(row);
  }
}

describe("Products API server-side pagination, filtering, and sorting", () => {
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

  it("keeps backwards-compatible plain array response when called without query params", async () => {
    const res = await fetch(`${baseUrl}/api/products`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(Array.isArray(body), true);
    assert.equal(body.length, 6);
  });

  it("returns paginated slices with metadata and distinct genres", async () => {
    const page1Res = await fetch(`${baseUrl}/api/products?page=1&limit=4&sort=precio-asc`);
    const page1 = await page1Res.json();

    assert.equal(page1Res.status, 200);
    assert.equal(page1.data.length, 4);
    assert.deepEqual(page1.pagination, {
      page: 1,
      limit: 4,
      total: 6,
      totalPages: 2,
      hasNext: true,
      hasPrev: false,
    });
    assert.equal(page1.data[0].title, "Clics Modernos");
    assert.equal(page1.data[3].title, "The Romantic");
    assert.equal(page1.filters.genres.length, 6);

    const page2Res = await fetch(`${baseUrl}/api/products?page=2&limit=4&sort=precio-asc`);
    const page2 = await page2Res.json();
    assert.equal(page2.data.length, 2);
    assert.equal(page2.pagination.hasNext, false);
    assert.equal(page2.pagination.hasPrev, true);
    assert.equal(page2.data[1].title, "Petal");
  });

  it("filters by condition, genre, search query, and in_stock in SQL", async () => {
    const vintageRes = await fetch(`${baseUrl}/api/products?condition=vintage&in_stock=true`);
    const vintage = await vintageRes.json();
    assert.equal(vintage.pagination.total, 1);
    assert.equal(vintage.data[0].title, "The Romantic");

    const searchRes = await fetch(`${baseUrl}/api/products?q=pink`);
    const search = await searchRes.json();
    assert.equal(search.pagination.total, 1);
    assert.equal(search.data[0].artist, "Pink Floyd");

    const genreRes = await fetch(`${baseUrl}/api/products?genre=k-pop`);
    const genre = await genreRes.json();
    assert.equal(genre.pagination.total, 1);
    assert.equal(genre.data[0].title, "ARIRANG");
  });

  it("safely handles invalid sort, negative page, and excessive limit without errors", async () => {
    const res = await fetch(
      `${baseUrl}/api/products?page=-5&limit=999&sort=DROP%20TABLE%20products`
    );
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.pagination.page, 1);
    assert.equal(body.pagination.limit, 50);
    assert.equal(body.data.length, 6);
  });
});
