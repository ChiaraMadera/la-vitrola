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
    image_url: "",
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
    image_url: "",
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
    image_url: "",
  },
];

initDatabase();

const insert = db.prepare(`
  INSERT INTO products (title, artist, description,condition,genre_music,year,featured, price, stock, image_url)
  VALUES (@title, @artist, @description,@condition,
    @genre_music,@year,@featured, @price, @stock, @image_url)
`);

const seed = db.transaction((items) => {
  for (const item of items) {
    insert.run(item);
  }
});

seed(sampleVinyls);
console.log(`Seeded ${sampleVinyls.length} vinyls.`);
