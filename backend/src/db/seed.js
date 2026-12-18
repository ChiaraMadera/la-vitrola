import "dotenv/config";
import db, { initDatabase } from "./database.js";

const sampleVinyls = [
  {
    title: "Abbey Road",
    artist: "The Beatles",
    description:
      "Undécimo álbum de estudio de The Beatles, grabado en los emblemáticos estudios Abbey Road de Londres. Edición remasterizada en vinilo de 180g con Come Together, Something, Here Comes the Sun y el inolvidable medley del Lado B.",
    condition: "nuevo",
    genre_music: "Rock",
    year: 1969,
    featured: 1,
    price: 45000,
    stock: 5,
    image_url: "/imagenes/PRODUCTOS/ABBEY_ROAD_The_Beatles.jpg",
  },
  {
    title: "The Dark Side of the Moon",
    artist: "Pink Floyd",
    description:
      "Obra maestra del rock progresivo en edición vintage de 1973 bajo el legendario sello Harvest Records. Tapa desplegable gatefold con sonido profundo ideal para equipos de alta fidelidad.",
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
    description:
      "Segundo álbum solista de Charly García, grabado en Nueva York en 1983 y considerado una obra cumbre del rock argentino. Reedición en vinilo de 180g con Nos siguen pegando abajo, No me dejan salir y Los dinosaurios.",
    condition: "nuevo",
    genre_music: "Rock Nacional",
    year: 1983,
    featured: 0,
    price: 42000,
    stock: 4,
    image_url: "/imagenes/PRODUCTOS/CLICS_MODERNOS_Charly_Garcia.jpg",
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
  {
    title: "Off the Wall",
    artist: "Michael Jackson",
    description:
      "Quinto álbum de estudio producido por Quincy Jones que marcó el salto solista de Michael Jackson. Prensado vintage de 1979 con clásicos como Don't Stop 'Til You Get Enough y Rock with You.",
    condition: "vintage",
    genre_music: "Disco / Funk",
    year: 1979,
    featured: 1,
    price: 79900,
    stock: 4,
    image_url: "/imagenes/PRODUCTOS/OFF THE WALL_MICHAEL JACKSON.jpg",
  },
  {
    title: "After Hours",
    artist: "The Weeknd",
    description:
      "Cuarto álbum de estudio de The Weeknd en edición doble vinilo de 180g. Fusión de R&B contemporáneo y synth-pop ochentoso con Blinding Lights, Save Your Tears y In Your Eyes.",
    condition: "nuevo",
    genre_music: "R&B",
    year: 2020,
    featured: 1,
    price: 169000,
    stock: 6,
    image_url: "/imagenes/PRODUCTOS/AFTER HOURS_THE_WEEKND.jpg",
  },
  {
    title: "Thriller (Edición 1982)",
    artist: "Michael Jackson",
    description:
      "El álbum más vendido de la historia de la música en edición vintage de época. Tapa desplegable gatefold con Billie Jean, Beat It y Thriller revisado pista por pista.",
    condition: "vintage",
    genre_music: "Pop",
    year: 1982,
    featured: 1,
    price: 84900,
    stock: 3,
    image_url: "/imagenes/PRODUCTOS/THRILLER1982_MICHAEL_JACKSON.jpg",
  },
  {
    title: "Hit Me Hard and Soft",
    artist: "Billie Eilish",
    description:
      "Tercer álbum de estudio producido junto a Finneas en vinilo Eco-Mix 100% reciclado y empaque sustentable. Incluye Lunch, Birds of a Feather y Chihiro.",
    condition: "nuevo",
    genre_music: "Pop",
    year: 2024,
    featured: 1,
    price: 125000,
    stock: 7,
    image_url: "/imagenes/PRODUCTOS/HIT ME HARD AND SOFT_BILLIE_EILISH.jpg",
  },
  {
    title: "Starboy",
    artist: "The Weeknd",
    description:
      "Doble LP en vinilo rojo translúcido del aclamado álbum de 2016 con colaboraciones de Daft Punk, Lana Del Rey y Kendrick Lamar. Sonido contundente y arte de tapa icónico.",
    condition: "nuevo",
    genre_music: "R&B",
    year: 2016,
    featured: 0,
    price: 195000,
    stock: 5,
    image_url: "/imagenes/PRODUCTOS/STARBOY_THE_WEEKND.jpg",
  },
  {
    title: "Espresso (Single Edition)",
    artist: "Sabrina Carpenter",
    description:
      "Edición coleccionable en vinilo color marrón espresso a 45 RPM del hit mundial de Sabrina Carpenter. Ideal para coleccionistas de singles modernos.",
    condition: "nuevo",
    genre_music: "Pop",
    year: 2024,
    featured: 0,
    price: 58000,
    stock: 8,
    image_url: "/imagenes/PRODUCTOS/ESPRESSO_SABRINA CARPENTER.jpg",
  },
  {
    title: "Almendra",
    artist: "Almendra (Luis Alberto Spinetta)",
    description:
      "Álbum debut homónimo y piedra angular del rock nacional argentino, con la emblemática portada del hombre de la lágrima ilustrada por Spinetta. Incluye Muchacha (Ojos de papel) y Ana no duerme.",
    condition: "vintage",
    genre_music: "Rock Nacional",
    year: 1969,
    featured: 0,
    price: 45900,
    stock: 0,
    image_url: "/imagenes/PRODUCTOS/ALMENDRA_Spinetta.jpg",
  },
  {
    title: "Signos",
    artist: "Soda Stereo",
    description:
      "Tercer álbum de estudio de Soda Stereo que consolidó a la banda en toda Hispanoamérica. Prensado vintage de 1986 en carpeta gatefold con Persiana americana, Prófugos, Signos y El Rito.",
    condition: "vintage",
    genre_music: "Rock Nacional",
    year: 1986,
    featured: 0,
    price: 65000,
    stock: 3,
    image_url: "/imagenes/PRODUCTOS/SIGNOS_Soda_Stereo.jpg",
  },
  {
    title: "Back in Black",
    artist: "AC/DC",
    description:
      "Clásico inmortal del hard rock lanzado en 1980 en homenaje a Bon Scott, con la icónica tapa negra en relieve. Incluye Hells Bells, Shoot to Thrill, Back in Black y You Shook Me All Night Long.",
    condition: "vintage",
    genre_music: "Rock",
    year: 1980,
    featured: 0,
    price: 118000,
    stock: 4,
    image_url: "/imagenes/PRODUCTOS/Back In Black_AC_DC.jpeg",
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
  "SELECT id, image_url, description FROM products WHERE title = ? AND artist = ? LIMIT 1"
);

const updateDetails = db.prepare(
  "UPDATE products SET image_url = ?, description = ? WHERE id = ?"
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
  let updated = 0;
  let insertedCoupons = 0;
  for (const item of items) {
    const existing = findExisting.get(item.title, item.artist);
    if (!existing) {
      insert.run(item);
      inserted += 1;
    } else if (
      (item.image_url && existing.image_url !== item.image_url) ||
      (item.description && existing.description !== item.description)
    ) {
      updateDetails.run(
        item.image_url || existing.image_url,
        item.description || existing.description,
        existing.id
      );
      updated += 1;
    }
  }

  for (const coupon of coupons) {
    if (!findExistingCoupon.get(coupon.code)) {
      insertCoupon.run(coupon);
      insertedCoupons += 1;
    }
  }

  return { inserted, updated, insertedCoupons };
});

const { inserted, updated, insertedCoupons } = seed(sampleVinyls, sampleCoupons);
console.log(
  `Seed complete: ${inserted} new vinyls inserted, ${updated} vinyls updated, ${insertedCoupons} new coupons inserted.`
);
