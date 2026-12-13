import { HttpError } from "../utils/httpError.js";

export function normalizeCouponCode(rawCode) {
  return typeof rawCode === "string" ? rawCode.trim().toUpperCase() : "";
}

export function evaluateCoupon(db, rawCode, subtotal) {
  const code = normalizeCouponCode(rawCode);
  if (!code) {
    throw new HttpError(400, "Ingresá un código de cupón válido");
  }

  const parsedSubtotal = Number(subtotal);
  if (!Number.isFinite(parsedSubtotal) || parsedSubtotal < 0) {
    throw new HttpError(400, "El subtotal debe ser un número mayor o igual a 0");
  }

  const coupon = db
    .prepare("SELECT * FROM coupons WHERE UPPER(code) = ? LIMIT 1")
    .get(code);

  if (!coupon) {
    throw new HttpError(404, `El cupón "${code}" no existe`);
  }

  if (coupon.active !== 1) {
    throw new HttpError(400, `El cupón "${coupon.code}" no está activo`);
  }

  if (coupon.expires_at) {
    const expiresAtMs = Date.parse(coupon.expires_at);
    if (Number.isFinite(expiresAtMs) && expiresAtMs < Date.now()) {
      throw new HttpError(400, `El cupón "${coupon.code}" está vencido`);
    }
  }

  if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
    throw new HttpError(400, `El cupón "${coupon.code}" alcanzó su límite de usos`);
  }

  if (parsedSubtotal < coupon.min_subtotal) {
    throw new HttpError(
      400,
      `El cupón "${coupon.code}" requiere un mínimo de compra de $${Math.round(
        coupon.min_subtotal
      ).toLocaleString("es-AR")}`
    );
  }

  const discountAmount =
    coupon.discount_type === "percent"
      ? Math.round(parsedSubtotal * (coupon.discount_value / 100))
      : Math.min(parsedSubtotal, Math.round(coupon.discount_value));

  return {
    coupon,
    code: coupon.code,
    discountType: coupon.discount_type,
    discountValue: coupon.discount_value,
    discountAmount,
    minSubtotal: coupon.min_subtotal,
  };
}
