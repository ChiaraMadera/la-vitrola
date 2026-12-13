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

<<<<<<< Updated upstream
  const parsedShippingCost = Number(shipping_cost);

  if (!Number.isFinite(parsedShippingCost) || parsedShippingCost < 0) {
    return res.status(400).json({
      message: "El costo de envío debe ser un número mayor o igual a 0",
=======
  //Descuento y envio
   const parsedDiscount = Number(discount);
  const parsedShippingCost = Number(shipping_cost);

  if (
    !Number.isFinite(parsedDiscount) ||
    parsedDiscount < 0 ||
    !Number.isFinite(parsedShippingCost) ||
    parsedShippingCost < 0
  ) {
    return res.status(400).json({
      message: "El descuento y el costo de envío deben ser números válidos y no negativos",
>>>>>>> Stashed changes
    });
  }
  //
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

<<<<<<< Updated upstream
    const processOrder = db.transaction((rawItems) => {
      const consolidatedItems = consolidateOrderItems(rawItems);
      let subtotal = 0;
      const preparedItems = [];

      for (const { productId, quantity } of consolidatedItems) {
=======
    const processOrder = db.transaction((orderItems) => {
    // suma id repetidos
      const groupedItems = new Map();

      for (const item of orderItems) {
        const productId = item.product_id ?? item.productId ?? item.id;
        const quantity = Number(item.quantity);

        if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
          throw { status: 400, message: "ID de producto o cantidad inválidos" };
        }

        const currentQty = groupedItems.get(productId) || 0;
        groupedItems.set(productId, currentQty + quantity);
      }

      // revisa stock
      let subtotal = 0;
      const preparedItems = [];
        for (const [productId, quantity] of groupedItems.entries()) {
>>>>>>> Stashed changes
        const product = getProduct.get(productId);
        if (!product) {
          throw new HttpError(404, `El vinilo con ID ${productId} no existe`);
        }
        
        if (product.stock < quantity) {
<<<<<<< Updated upstream
          throw new HttpError(
            400,
            `Stock insuficiente para "${product.title}" (disponible: ${product.stock})`
          );
=======
          throw {
            status: 400,
            message: `Stock insuficiente para "${product.title}" (solicitado: ${quantity}, (disponible: ${product.stock})`,
          };
>>>>>>> Stashed changes
        }

        subtotal += product.price * quantity;
        preparedItems.push({ product, quantity });
      }

<<<<<<< Updated upstream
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
=======
      // Calcular total
      const total = Math.max(0, subtotal -  parsedDiscount + parsedShippingCost);
>>>>>>> Stashed changes
      const code = generateOrderCode();

      const orderResult = insertOrder.run(
        code,
<<<<<<< Updated upstream
        cleanCustomer,
        cleanEmail,
        cleanShippingMethod,
        cleanAddress,
        cleanPaymentMethod,
        appliedCoupon ? appliedCoupon.code : null,
        serverDiscount,
=======
        customer.trim(),
        email.trim(),
        shipping_method.trim(),
        address.trim(),
        payment_method.trim(),
        parsedDiscount,
>>>>>>> Stashed changes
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

function hydrateOrder(orderRow) {
  const itemRows = db
    .prepare(
      `
      SELECT
        oi.product_id,
        oi.quantity,
        oi.unit_price,
        p.title,
        p.artist,
        p.image_url
      FROM order_items oi
      LEFT JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ?
      ORDER BY oi.id ASC
    `
    )
    .all(orderRow.id);

  const items = itemRows.map((row) => ({
    product_id: row.product_id,
    title: row.title || `Vinilo #${row.product_id}`,
    artist: row.artist || "Catálogo histórico",
    image_url: row.image_url || "",
    quantity: row.quantity,
    unit_price: row.unit_price,
    subtotal: row.unit_price * row.quantity,
  }));

  const subtotal = items.reduce((acc, item) => acc + item.subtotal, 0);

  return {
    id: orderRow.id,
    code: orderRow.code,
    created_at: orderRow.created_at,
    customer: orderRow.customer,
    email: orderRow.email,
    shipping_method: orderRow.shipping_method,
    address: orderRow.address,
    payment_method: orderRow.payment_method,
    coupon_code: orderRow.coupon_code || null,
    subtotal,
    discount: orderRow.discount,
    shipping_cost: orderRow.shipping_cost,
    total: orderRow.total,
    items,
  };
}

export function getOrderByCode(req, res) {
  try {
    const rawCode = String(req.params?.code || "")
      .trim()
      .replace(/^#/, "")
      .toUpperCase();

    if (!rawCode) {
      return res.status(400).json({ message: "Debes ingresar un código de orden válido" });
    }

    const orderRow = db
      .prepare("SELECT * FROM orders WHERE UPPER(code) = ? LIMIT 1")
      .get(rawCode);

    if (!orderRow) {
      return res.status(404).json({ message: `No se encontró ninguna orden con código "${rawCode}"` });
    }

    res.json(hydrateOrder(orderRow));
  } catch (error) {
    res.status(500).json({ message: "Error al consultar la orden", error: error.message });
  }
}

export function getOrdersByEmail(req, res) {
  try {
    const email = normalizeRequiredString(req.query?.email);
    if (!email) {
      return res
        .status(400)
        .json({ message: "Debes enviar el parámetro email para consultar el historial de compras" });
    }

    const orderRows = db
      .prepare("SELECT * FROM orders WHERE LOWER(email) = LOWER(?) ORDER BY created_at DESC, id DESC")
      .all(email);

    res.json(orderRows.map(hydrateOrder));
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el historial de órdenes", error: error.message });
  }
}
