import crypto from "node:crypto";
import db from "../db/database.js";
import { evaluateCoupon, normalizeCouponCode } from "../services/coupons.service.js";
import { HttpError } from "../utils/httpError.js";

function generateOrderCode() {
  return `VIT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

function normalizeRequiredString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function calculatePaymentDiscount(paymentMethod, subtotal) {
  return paymentMethod.toLowerCase().includes("transferencia")
    ? Math.round(subtotal * 0.1)
    : 0;
}

function consolidateOrderItems(items) {
  const quantitiesByProductId = new Map();

  for (const item of items) {
    const rawId = item?.product_id ?? item?.productId ?? item?.id;
    const productId = Number(rawId);
    const quantity = Number(item?.quantity);

    if (
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      throw new HttpError(400, "ID de producto o cantidad inválidos");
    }

    quantitiesByProductId.set(
      productId,
      (quantitiesByProductId.get(productId) || 0) + quantity
    );
  }

  return Array.from(quantitiesByProductId.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export function createOrder(req, res) {
  const {
    customer,
    email,
    shipping_method,
    address,
    payment_method,
    coupon_code,
    couponCode,
    shipping_cost = 0,
    items,
  } = req.body ?? {};

  const cleanCustomer = normalizeRequiredString(customer);
  const cleanEmail = normalizeRequiredString(email);
  const cleanShippingMethod = normalizeRequiredString(shipping_method);
  const cleanAddress = normalizeRequiredString(address);
  const cleanPaymentMethod = normalizeRequiredString(payment_method);
  const rawCouponCode = normalizeCouponCode(coupon_code ?? couponCode ?? "");

  if (
    !cleanCustomer ||
    !cleanEmail ||
    !cleanShippingMethod ||
    !cleanAddress ||
    !cleanPaymentMethod
  ) {
    return res.status(400).json({
      message: "Faltan datos obligatorios del cliente, envío o método de pago",
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      message: "La compra debe incluir al menos un vinilo",
    });
  }

  const parsedShippingCost = Number(shipping_cost);

  if (!Number.isFinite(parsedShippingCost) || parsedShippingCost < 0) {
    return res.status(400).json({
      message: "El costo de envío debe ser un número mayor o igual a 0",
    });
  }

  try {
    const getProduct = db.prepare("SELECT * FROM products WHERE id = ?");
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        code, customer, email, shipping_method, address, payment_method, coupon_code, discount, shipping_cost, total
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, quantity, unit_price)
      VALUES (?, ?, ?, ?)
    `);
    const updateStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");
    const incrementCouponUsage = db.prepare(
      "UPDATE coupons SET used_count = used_count + 1 WHERE id = ?"
    );

    const processOrder = db.transaction((rawItems) => {
      const consolidatedItems = consolidateOrderItems(rawItems);
      let subtotal = 0;
      const preparedItems = [];

      for (const { productId, quantity } of consolidatedItems) {
        const product = getProduct.get(productId);
        if (!product) {
          throw new HttpError(404, `El vinilo con ID ${productId} no existe`);
        }

        if (product.stock < quantity) {
          throw new HttpError(
            400,
            `Stock insuficiente para "${product.title}" (disponible: ${product.stock})`
          );
        }

        subtotal += product.price * quantity;
        preparedItems.push({ product, quantity });
      }

      const paymentDiscount = calculatePaymentDiscount(cleanPaymentMethod, subtotal);
      let appliedCoupon = null;
      let couponDiscount = 0;

      if (rawCouponCode) {
        const evaluated = evaluateCoupon(db, rawCouponCode, subtotal);
        appliedCoupon = evaluated.coupon;
        couponDiscount = evaluated.discountAmount;
      }

      const serverDiscount = Math.min(subtotal, paymentDiscount + couponDiscount);
      const total = Math.max(0, subtotal - serverDiscount + parsedShippingCost);
      const code = generateOrderCode();

      const orderResult = insertOrder.run(
        code,
        cleanCustomer,
        cleanEmail,
        cleanShippingMethod,
        cleanAddress,
        cleanPaymentMethod,
        appliedCoupon ? appliedCoupon.code : null,
        serverDiscount,
        parsedShippingCost,
        total
      );

      const orderId = orderResult.lastInsertRowid;

      for (const { product, quantity } of preparedItems) {
        insertOrderItem.run(orderId, product.id, quantity, product.price);
        updateStock.run(quantity, product.id);
      }

      if (appliedCoupon) {
        incrementCouponUsage.run(appliedCoupon.id);
      }

      return {
        orderId,
        code,
        subtotal,
        discount: serverDiscount,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        total,
      };
    });

    const result = processOrder(items);

    res.status(201).json({
      message: "Compra registrada exitosamente",
      order_id: result.orderId,
      code: result.code,
      subtotal: result.subtotal,
      discount: result.discount,
      coupon_code: result.couponCode,
      shipping_cost: parsedShippingCost,
      total: result.total,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.status).json({ message: error.message });
    }
    res.status(500).json({ message: "Error al procesar la compra", error: error.message });
  }
}
