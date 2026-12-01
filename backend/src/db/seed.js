import "dotenv/config";
import db, { initDatabase } from "./database.js";

// TODO (Integrante 1): Replace or expand with the store's real vinyl catalog.
const sampleVinyls = [
  {
    title: "Abbey Road",
    artist: "The Beatles",
    description: "Remastered 180g vinyl edition.",
    price: 45000,
    stock: 5,
    image_url: "",
  },
  {
    title: "The Dark Side of the Moon",
    artist: "Pink Floyd",
    description: "Classic progressive rock album on vinyl.",
    price: 48000,
    stock: 3,
    image_url: "",
  },
  {
    title: "Clics Modernos",
    artist: "Charly Garcia",
    description: "Iconic Argentine rock album reissued on vinyl.",
    price: 42000,
    stock: 4,
    image_url: "",
  },
];

initDatabase();

const insert = db.prepare(`
  INSERT INTO products (title, artist, description, price, stock, image_url)
  VALUES (@title, @artist, @description, @price, @stock, @image_url)
`);

const seed = db.transaction((items) => {
  for (const item of items) {
    insert.run(item);
  }
});

seed(sampleVinyls);
console.log(`Seeded ${sampleVinyls.length} vinyls.`);
