import { Router } from "express";
import { createOrder, getOrderByCode, getOrdersByEmail } from "../controllers/orders.controller.js";

const router = Router();

router.get("/", getOrdersByEmail);
router.get("/:code", getOrderByCode);
router.post("/", createOrder);

export default router;
