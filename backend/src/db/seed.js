import "dotenv/config";
import db, { initDatabase } from "./database.js";

const sampleVinyls = [
  {
    title: "Abbey Road",
    artist: "The Beatles",
    description: "Remastered 180g vinyl edition.",
    condition: "nuevo",
    genre_music: "Rock",
    year: 1969,
    featured: 1,
    price: 45000,
    stock: 5,
    image_url:
      "https://coverartarchive.org/release-group/9162580e-5df4-32de-80cc-f45a8d8a9b1d/front-500",
  },
  {
    title: "The Dark Side of the Moon",
    artist: "Pink Floyd",
    description: "Classic progressive rock album on vinyl.",
    condition: "vintage",
    genre_music: "Progressive Rock",
    year: 1973,
    featured: 1,
    price: 48000,
    stock: 3,
    image_url: "/imagenes/PRODUCTOS/The Dark Side Of The Moon (1973)_Pink_Floyd.jpeg",
  },
  {
    title: "Clics Modernos",
    artist: "Charly Garcia",
    description: "Iconic Argentine rock album reissued on vinyl.",
    condition: "nuevo",
    genre_music: "Rock Nacional",
    year: 1983,
    featured: 0,
    price: 42000,
    stock: 4,
    image_url:
      "https://upload.wikimedia.org/wikipedia/en/7/73/Clics_modernos.jpg",
  },
  {
    title: "ARIRANG",
    artist: "BTS",
    description:
      "Lanzamiento 2026 de BTS en edición especial en vinilo de colección con arte exclusivo. Prensado sellado de fábrica que celebra el regreso grupal completo.",
    condition: "nuevo",
    genre_music: "K-Pop",
    year: 2026,
    featured: 1,
    price: 92000,
    stock: 5,
    image_url: "/imagenes/PRODUCTOS/ARIRANG_BTS.jpg",
  },
  {
    title: "Petal",
    artist: "Ariana Grande",
    description:
      "Octavo álbum de estudio de Ariana Grande en prensado blanco perlado translúcido, producido junto a Ilya Salmanzadeh y Max Martin. Incluye Hate That I Made You Love Me y Petal.",
    condition: "nuevo",
    genre_music: "Pop",
    year: 2026,
    featured: 0,
    price: 112000,
    stock: 2,
    image_url: "/imagenes/PRODUCTOS/PETAL_ARIANA GRANDE.jpg",
  },
  {
    title: "Kiss All the Time. Disco, Occasionally.",
    artist: "Harry Styles",
    description:
      "Lanzamiento de marzo de 2026 de Harry Styles que combina pop contemporáneo, groove bailable y guiños disco en vinilo nuevo de 180g sellado de fábrica.",
    condition: "nuevo",
    genre_music: "Pop",
    year: 2026,
    featured: 1,
    price: 98000,
    stock: 6,
    image_url:
      "/imagenes/PRODUCTOS/KISS ALL THE TIME . Disco, Occasionally._Harry_Styles.jpeg",
  },
  {
    title: "The Romantic",
    artist: "Bruno Mars",
    description:
      "Cuarto álbum solista de Bruno Mars publicado en febrero de 2026 por Atlantic Records. Prensado nuevo en vinilo rojo translúcido con arreglos de R&B, funk y soul clásico.",
    condition: "nuevo",
    genre_music: "R&B",
    year: 2026,
    featured: 1,
    price: 78500,
    stock: 5,
    image_url: "/imagenes/PRODUCTOS/THE ROMANTIC_Bruno_Mars.jpg",
  },
  {
    title: "you seem pretty sad for a girl so in love",
    artist: "Olivia Rodrigo",
    description:
      "Tercer álbum de estudio de Olivia Rodrigo editado en junio de 2026 por Geffen / Interscope Records. Fusión de pop alternativo y guitarras rock en prensado nuevo de colección.",
    condition: "nuevo",
    genre_music: "Pop",
    year: 2026,
    featured: 0,
    price: 105000,
    stock: 7,
    image_url:
      "/imagenes/PRODUCTOS/you seem pretty sad for a girl so in love_Olivia_Rodrigo.jpeg",
  },
];

const sampleCoupons = [
  {
    code: "VINILO10",
    discount_type: "percent",
    discount_value: 10,
    min_subtotal: 0,
    max_uses: null,
    expires_at: null,
    active: 1,
  },
  {
    code: "VITROLA15",
    discount_type: "percent",
    discount_value: 15,
    min_subtotal: 100000,
    max_uses: 50,
    expires_at: null,
    active: 1,
  },
  {
    code: "BIENVENIDA",
    discount_type: "fixed",
    discount_value: 8000,
    min_subtotal: 50000,
    max_uses: 100,
    expires_at: null,
    active: 1,
  },
];

initDatabase();

const findExisting = db.prepare(
  "SELECT id, image_url FROM products WHERE title = ? AND artist = ? LIMIT 1"
);

const updateImage = db.prepare(
  "UPDATE products SET image_url = ? WHERE id = ?"
);

const insert = db.prepare(`
  INSERT INTO products (title, artist, description, condition, genre_music, year, featured, price, stock, image_url)
  VALUES (@title, @artist, @description, @condition, @genre_music, @year, @featured, @price, @stock, @image_url)
`);

const findExistingCoupon = db.prepare(
  "SELECT id FROM coupons WHERE UPPER(code) = UPPER(?) LIMIT 1"
);

const insertCoupon = db.prepare(`
  INSERT INTO coupons (code, discount_type, discount_value, min_subtotal, max_uses, expires_at, active)
  VALUES (@code, @discount_type, @discount_value, @min_subtotal, @max_uses, @expires_at, @active)
`);

const seed = db.transaction((items, coupons) => {
  let inserted = 0;
  let updatedImages = 0;
  let insertedCoupons = 0;

  for (const item of items) {
    const existing = findExisting.get(item.title, item.artist);
    if (!existing) {
      insert.run(item);
      inserted += 1;
    } else if (item.image_url && existing.image_url !== item.image_url) {
      updateImage.run(item.image_url, existing.id);
      updatedImages += 1;
    }
  }

  for (const coupon of coupons) {
    if (!findExistingCoupon.get(coupon.code)) {
      insertCoupon.run(coupon);
      insertedCoupons += 1;
    }
  }

  return { inserted, updatedImages, insertedCoupons };
});

const { inserted, updatedImages, insertedCoupons } = seed(sampleVinyls, sampleCoupons);
console.log(
  `Seed complete: ${inserted} new vinyls inserted, ${updatedImages} covers updated, ${insertedCoupons} new coupons inserted.`
);
