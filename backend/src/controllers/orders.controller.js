import crypto from "node:crypto";
import db from "../db/database.js";

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function generateOrderCode() {
  return `VIT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

function normalizeRequiredString(value) {
  return typeof value === "string" ? value.trim() : "";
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
    discount = 0,
    shipping_cost = 0,
    items,
  } = req.body ?? {};

  const cleanCustomer = normalizeRequiredString(customer);
  const cleanEmail = normalizeRequiredString(email);
  const cleanShippingMethod = normalizeRequiredString(shipping_method);
  const cleanAddress = normalizeRequiredString(address);
  const cleanPaymentMethod = normalizeRequiredString(payment_method);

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

  const parsedDiscount = Number(discount);
  const parsedShippingCost = Number(shipping_cost);

  if (
    !Number.isFinite(parsedDiscount) ||
    parsedDiscount < 0 ||
    !Number.isFinite(parsedShippingCost) ||
    parsedShippingCost < 0
  ) {
    return res.status(400).json({
      message: "El descuento y el costo de envío deben ser números mayores o iguales a 0",
    });
  }

  try {
    const getProduct = db.prepare("SELECT * FROM products WHERE id = ?");
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        code, customer, email, shipping_method, address, payment_method, discount, shipping_cost, total
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, quantity, unit_price)
      VALUES (?, ?, ?, ?)
    `);
    const updateStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");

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

      const total = Math.max(0, subtotal - parsedDiscount + parsedShippingCost);
      const code = generateOrderCode();

      const orderResult = insertOrder.run(
        code,
        cleanCustomer,
        cleanEmail,
        cleanShippingMethod,
        cleanAddress,
        cleanPaymentMethod,
        parsedDiscount,
        parsedShippingCost,
        total
      );

      const orderId = orderResult.lastInsertRowid;

      for (const { product, quantity } of preparedItems) {
        insertOrderItem.run(orderId, product.id, quantity, product.price);
        updateStock.run(quantity, product.id);
      }

      return { orderId, code, total };
    });

    const result = processOrder(items);

    res.status(201).json({
      message: "Compra registrada exitosamente",
      order_id: result.orderId,
      code: result.code,
      total: result.total,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.status).json({ message: error.message });
    }
    res.status(500).json({ message: "Error al procesar la compra", error: error.message });
  }
}
