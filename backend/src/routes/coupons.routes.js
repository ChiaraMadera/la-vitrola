import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { validateCoupon } from "../controllers/coupons.controller.js";

const router = Router();

router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 60,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

router.post("/validate", validateCoupon);

export default router;
