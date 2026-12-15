import db from "../db/database.js";
import { evaluateCoupon } from "../services/coupons.service.js";
import { HttpError } from "../utils/httpError.js";

export function validateCoupon(req, res) {
  const { code, subtotal = 0 } = req.body ?? {};

  try {
    const result = evaluateCoupon(db, code, subtotal);
    res.json({
      valid: true,
      code: result.code,
      discount_type: result.discountType,
      discount_value: result.discountValue,
      discount_amount: result.discountAmount,
      min_subtotal: result.minSubtotal,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.status).json({ valid: false, message: error.message });
    }
    res.status(500).json({ valid: false, message: "Error al validar el cupón", error: error.message });
  }
}
