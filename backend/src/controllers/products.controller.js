import db from "../db/database.js";

function mapProduct(row) {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    description: row.description,
    condition: row.condition,
    genre_music: row.genre_music,
    year: row.year,
    featured: Boolean(row.featured), 
    price: row.price,
    stock: row.stock,
    image_url: row.image_url,
  };
}

const SORT_CLAUSES = {
  destacados: "featured DESC, id ASC",
  "precio-asc": "price ASC, id ASC",
  "precio-desc": "price DESC, id ASC",
  "anio-desc": "year DESC, id ASC",
  "anio-asc": "year ASC, id ASC",
};

const PAGINATION_QUERY_KEYS = [
  "page",
  "limit",
  "q",
  "condition",
  "genre",
  "sort",
  "in_stock",
];

function parsePositiveInt(raw, fallback, { min = 1, max = Number.MAX_SAFE_INTEGER } = {}) {
  const parsed = Number.parseInt(String(raw ?? ""), 10);
  if (!Number.isFinite(parsed) || parsed < min) return fallback;
  return Math.min(parsed, max);
}

// Todos los productos (array plano si no hay query params; paginado + filtros SQL si los hay)
export function getAllProducts(req, res) {
  try {
    const query = req.query ?? {};
    const usePaginatedMode = PAGINATION_QUERY_KEYS.some(
      (key) => query[key] !== undefined && String(query[key]).trim() !== ""
    );

    if (!usePaginatedMode) {
      const rows = db.prepare("SELECT * FROM products").all();
      return res.json(rows.map(mapProduct));
    }

    const conditions = [];
    const params = [];

    const conditionFilter = String(query.condition ?? "").trim().toLowerCase();
    if (conditionFilter === "vintage" || conditionFilter === "nuevo") {
      conditions.push("LOWER(condition) = ?");
      params.push(conditionFilter);
    }

    const genreFilter = String(query.genre ?? "").trim();
    if (genreFilter && genreFilter.toLowerCase() !== "todos") {
      conditions.push("LOWER(genre_music) = LOWER(?)");
      params.push(genreFilter);
    }

    const searchTerm = String(query.q ?? "").trim();
    if (searchTerm) {
      const likeTerm = `%${searchTerm}%`;
      conditions.push(
        "(title LIKE ? OR artist LIKE ? OR genre_music LIKE ? OR description LIKE ?)"
      );
      params.push(likeTerm, likeTerm, likeTerm, likeTerm);
    }

    const inStockRaw = String(query.in_stock ?? "").trim().toLowerCase();
    if (inStockRaw === "true" || inStockRaw === "1") {
      conditions.push("stock > 0");
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const sortKey = String(query.sort ?? "destacados").trim().toLowerCase();
    const orderByClause = SORT_CLAUSES[sortKey] || SORT_CLAUSES.destacados;

    const limit = parsePositiveInt(query.limit, 6, { min: 1, max: 50 });
    const requestedPage = parsePositiveInt(query.page, 1, { min: 1 });

    const { total } = db
      .prepare(`SELECT COUNT(*) AS total FROM products ${whereClause}`)
      .get(...params);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(requestedPage, totalPages);
    const offset = (page - 1) * limit;

    const rows = db
      .prepare(`SELECT * FROM products ${whereClause} ORDER BY ${orderByClause} LIMIT ? OFFSET ?`)
      .all(...params, limit, offset);

    const genreRows = db
      .prepare("SELECT DISTINCT genre_music FROM products ORDER BY genre_music COLLATE NOCASE ASC")
      .all();

    res.json({
      data: rows.map(mapProduct),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
      filters: {
        genres: genreRows.map((row) => row.genre_music),
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Error al obtener los productos", error: error.message });
  }
}

// filtra por titulo
export function searchProductsByTitle(req, res) {
  try {
    const { title } = req.query;

    if (!title || title.trim() === "") {
      return res.status(400).json({ message: "Debes ingresar un título para buscar" });
    }

    const rows = db
      .prepare("SELECT * FROM products WHERE title LIKE ?")
      .all(`%${title.trim()}%`);

    res.json(rows.map(mapProduct));
  } catch (error) {
    res.status(500).json({ message: "Error al buscar por título", error: error.message });
  }
}

// filtra por artista
export function getProductsByArtist(req, res) {
  try {
    const { artist } = req.query;

    if (!artist || artist.trim() === "") {
      return res.status(400).json({ message: "Debes ingresar el nombre de un artista" });
    }

    const rows = db
      .prepare("SELECT * FROM products WHERE artist LIKE ?")
      .all(`%${artist.trim()}%`);

    res.json(rows.map(mapProduct));
  } catch (error) {
    res.status(500).json({ message: "Error al filtrar por artista", error: error.message });
  }
}

// Filtra por género
export function getProductsByGenre(req, res) {
  try {
    const { genre } = req.query;

    if (!genre || genre.trim() === "") {
      return res.status(400).json({ message: "Debes ingresar un género musical para filtrar" });
    }

    const rows = db
      .prepare("SELECT * FROM products WHERE genre_music LIKE ?")
      .all(`%${genre.trim()}%`);

    res.json(rows.map(mapProduct));
  } catch (error) {
    res.status(500).json({ message: "Error al filtrar por género musical", error: error.message });
  }
}

//ID
export function getProductById(req, res) {
  try {
    const { id } = req.params;
    const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id);

    if (!row) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    res.json(mapProduct(row));
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el producto", error: error.message });
  }
}

// funciones administrador
//crear
export function createProduct(req, res) {
  try {
    const {
      title,
      artist,
      description,
      condition,
      genre_music,
      year,
      featured = false,
      price,
      stock,
      image_url = "",
    } = req.body ?? {};

    const cleanTitle = typeof title === "string" ? title.trim() : "";
    const cleanArtist = typeof artist === "string" ? artist.trim() : "";
    const cleanDescription = typeof description === "string" ? description.trim() : "";
    const cleanCondition = typeof condition === "string" ? condition.trim().toLowerCase() : "";
    const cleanGenre = typeof genre_music === "string" ? genre_music.trim() : "";
    const cleanImageUrl = typeof image_url === "string" ? image_url.trim() : "";

    if (
      !cleanTitle ||
      !cleanArtist ||
      !cleanDescription ||
      !cleanCondition ||
      !cleanGenre ||
      year === undefined ||
      price === undefined ||
      stock === undefined
    ) {
      return res.status(400).json({ message: "Todos los campos principales son obligatorios" });
    }

    if (cleanCondition !== "vintage" && cleanCondition !== "nuevo") {
      return res.status(400).json({ message: "La condición debe ser 'vintage' o 'nuevo'" });
    }

    const numericYear = Number(year);
    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (year === null || 
      String(year).trim() === "" ||
      !Number.isInteger(numericYear) ||
      price === null ||
      String(price).trim() === "" ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0 ||
      stock === null ||
      String(stock).trim() === "" ||
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      return res.status(400).json({ message: "El año, precio o stock tienen valores inválidos" });
    }

    const insert = db.prepare(`
      INSERT INTO products (title, artist, description, condition, genre_music, year, featured, price, stock, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insert.run(
      cleanTitle,
      cleanArtist,
      cleanDescription,
      cleanCondition,
      cleanGenre,
      numericYear,
      featured ? 1 : 0,
      numericPrice,
      numericStock,
      cleanImageUrl
    );

    const newProduct = db.prepare("SELECT * FROM products WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json(mapProduct(newProduct));
  } catch (error) {
    res.status(500).json({ message: "Error al crear el producto", error: error.message });
  }
}

// Actualizar 
export function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(id);

    if (!existing) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    const body = req.body ?? {};
    const title = body.title !== undefined ? (typeof body.title === "string" ? body.title.trim() : "") : existing.title;
    const artist = body.artist !== undefined ? (typeof body.artist === "string" ? body.artist.trim() : "") : existing.artist;
    const description = body.description !== undefined ? (typeof body.description === "string" ? body.description.trim() : "") : existing.description;
    const condition = body.condition !== undefined ? (typeof body.condition === "string" ? body.condition.trim().toLowerCase() : "") : existing.condition;
    const genre_music = body.genre_music !== undefined ? (typeof body.genre_music === "string" ? body.genre_music.trim() : "") : existing.genre_music;
    const year = body.year !== undefined ? Number(body.year) : existing.year;
    const featured = body.featured !== undefined ? (body.featured ? 1 : 0) : existing.featured;
    const price = body.price !== undefined ? Number(body.price) : existing.price;
    const stock = body.stock !== undefined ? Number(body.stock) : existing.stock;
    const image_url =
      body.image_url !== undefined
        ? typeof body.image_url === "string"
          ? body.image_url.trim()
          : ""
        : existing.image_url;

    if (!title || !artist || !description || !genre_music) {
      return res.status(400).json({ message: "Los campos de texto obligatorios no pueden estar vacíos" });
    }

    if (condition !== "vintage" && condition !== "nuevo") {
      return res.status(400).json({ message: "La condición debe ser 'vintage' o 'nuevo'" });
    }

    if (
      (req.body.year !== undefined &&
        (req.body.year === null || String(req.body.year).trim() === "")) ||
      (req.body.price !== undefined &&
        (req.body.price === null || String(req.body.price).trim() === "")) ||
      (req.body.stock !== undefined &&
        (req.body.stock === null || String(req.body.stock).trim() === "")) ||
      !Number.isInteger(year) ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return res.status(400).json({ message: "El año, precio o stock tienen valores inválidos" });
    }

    db.prepare(`
      UPDATE products
      SET title = ?, artist = ?, description = ?, condition = ?, genre_music = ?,
          year = ?, featured = ?, price = ?, stock = ?, image_url = ?
      WHERE id = ?
    `).run(title, artist, description, condition, genre_music, year, featured, price, stock, image_url, id);

    const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
    res.json(mapProduct(updated));
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el producto", error: error.message });
  }
}

// Eliminar 
export function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(id);

    if (!existing) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    // Evitar borrar si el disco ya forma parte de una compra registrada
    const usedInOrder = db.prepare("SELECT id FROM order_items WHERE product_id = ? LIMIT 1").get(id);
    if (usedInOrder) {
      return res.status(400).json({
        message: "No se puede eliminar este vinilo porque tiene compras asociadas. Te recomendamos dejar su stock en 0.",
      });
    }

    db.prepare("DELETE FROM products WHERE id = ?").run(id);
    res.json({ message: "Producto eliminado correctamente", id: Number(id) });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el producto", error: error.message });
  }
}
