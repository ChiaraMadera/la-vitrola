import crypto from "node:crypto";
import db from "../db/database.js";

// Codigo 
function generateOrderCode() {
  return `VIT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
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
  } = req.body;

  // Validar pago y envío
  if (!customer || !email || !shipping_method || !address || !payment_method) {
    return res.status(400).json({
      message: "Faltan datos obligatorios del cliente, envío o método de pago",
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      message: "La compra debe incluir al menos un vinilo",
    });
  }

  // Descuento y envio
  if (Number(discount) < 0 || Number(shipping_cost) < 0) {
    return res.status(400).json({
      message: "El descuento y el costo de envío no pueden ser negativos",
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

    const processOrder = db.transaction((orderItems) => {
      let subtotal = 0;
      const preparedItems = [];

      for (const item of orderItems) {
        const productId = item.product_id ?? item.productId ?? item.id;
        const quantity = Number(item.quantity);

        if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
          throw { status: 400, message: "ID de producto o cantidad inválidos" };
        }

        const product = getProduct.get(productId);
        if (!product) {
          throw { status: 404, message: `El vinilo con ID ${productId} no existe` };
        }

        if (product.stock < quantity) {
          throw {
            status: 400,
            message: `Stock insuficiente para "${product.title}" (disponible: ${product.stock})`,
          };
        }

        subtotal += product.price * quantity;
        preparedItems.push({ product, quantity });
      }

      // Calcular total
      const total = Math.max(0, subtotal - Number(discount) + Number(shipping_cost));
      const code = generateOrderCode();

      const orderResult = insertOrder.run(
        code,
        customer.trim(),
        email.trim(),
        shipping_method.trim(),
        address.trim(),
        payment_method.trim(),
        Number(discount),
        Number(shipping_cost),
        total
      );

      const orderId = orderResult.lastInsertRowid;

      // Guardar cada detalle y descontar stock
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
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    res.status(500).json({ message: "Error al procesar la compra", error: error.message });
  }
}

