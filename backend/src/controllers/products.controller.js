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

// Todos los productos
export function getAllProducts(_req, res) {
  try {
    const rows = db.prepare("SELECT * FROM products").all();
    const products = rows.map(mapProduct);
    res.json(products);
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
    } = req.body;

    if (!title || !artist || !description || !condition || !genre_music || year === undefined || price === undefined || stock === undefined) {
      return res.status(400).json({ message: "Todos los campos principales son obligatorios" });
    }

    if (condition !== "vintage" && condition !== "nuevo") {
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
      title.trim(),
      artist.trim(),
      description.trim(),
      condition,
      genre_music.trim(),
      Number(year),
      featured ? 1 : 0, 
      Number(price),
      Number(stock),
      image_url.trim()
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

    const title = req.body.title !== undefined ? req.body.title.trim() : existing.title;
    const artist = req.body.artist !== undefined ? req.body.artist.trim() : existing.artist;
    const description = req.body.description !== undefined ? req.body.description.trim() : existing.description;
    const condition = req.body.condition !== undefined ? req.body.condition : existing.condition;
    const genre_music = req.body.genre_music !== undefined ? req.body.genre_music.trim() : existing.genre_music;
    const year = req.body.year !== undefined ? Number(req.body.year) : existing.year;
    const featured = req.body.featured !== undefined ? (req.body.featured ? 1 : 0) : existing.featured;
    const price = req.body.price !== undefined ? Number(req.body.price) : existing.price;
    const stock = req.body.stock !== undefined ? Number(req.body.stock) : existing.stock;
    const image_url = req.body.image_url !== undefined ? req.body.image_url.trim() : existing.image_url;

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
