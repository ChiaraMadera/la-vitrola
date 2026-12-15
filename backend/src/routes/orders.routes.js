import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { createOrder, getOrderByCode, getOrdersByEmail } from "../controllers/orders.controller.js";

const router = Router();

router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 50,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

router.get("/", getOrdersByEmail);
router.get("/:code", getOrderByCode);
router.post("/", createOrder);

export default router;
