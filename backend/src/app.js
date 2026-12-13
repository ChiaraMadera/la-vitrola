import express from "express";
import cors from "cors";
import productsRouter from "./routes/products.routes.js";
import ordersRouter from "./routes/orders.routes.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/products", productsRouter);
  app.use("/api/orders", ordersRouter);

  return app;
}
