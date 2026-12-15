import "dotenv/config";
import { initDatabase } from "./db/database.js";
import { createApp } from "./app.js";

initDatabase();

const app = createApp();
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
