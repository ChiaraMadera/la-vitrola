export const FREE_SHIPPING_THRESHOLD = 150000;
export const MAX_FEATURED = 5;
export const FEATURED_DOTS_COUNT = 4;

export const PICKUP_ADDRESS = "Retiro en disquería La Vitrola";

export const SHIPPING_OPTIONS = [
  {
    id: "domicilio",
    label: "Envío a domicilio (Correo Argentino / Andreani)",
    desc: "Empaquetado reforzado anti-golpes · 3 a 5 días hábiles.",
    cost: 8500,
    freeAboveThreshold: true,
    needsAddress: true
  },
  {
    id: "express",
    label: "Envío Express 24 h (Moto protegida)",
    desc: "Entrega prioritaria al día siguiente hábil en CABA y GBA.",
    cost: 12500,
    freeAboveThreshold: false,
    needsAddress: true
  },
  {
    id: "retiro",
    label: "Retiro en disquería La Vitrola",
    desc: "Sin cargo · Listo para retirar dentro de las 24 h hábiles.",
    cost: 0,
    freeAboveThreshold: false,
    needsAddress: false
  }
];

export const PAYMENT_OPTIONS = [
  {
    id: "tarjeta",
    label: "Tarjeta de Crédito o Débito",
    desc: "Hasta 3 cuotas sin interés con bancos adheridos.",
    badge: "3 cuotas s/i",
    discountRate: 0
  },
  {
    id: "transferencia",
    label: "Transferencia Bancaria",
    desc: "10% de descuento automático · Tenés hasta 10 minutos para transferir y enviar el comprobante por correo.",
    badge: "10% OFF",
    discountRate: 0.1
  }
];

const PRICE_FORMATTER = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

const DATE_FORMATTER = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short"
});

export function formatPrice(value) {
  return PRICE_FORMATTER.format(Number(value) || 0);
}

export function formatDate(date = new Date()) {
  return DATE_FORMATTER.format(date instanceof Date ? date : new Date(date));
}

export function getShippingOption(id) {
  return SHIPPING_OPTIONS.find((opt) => opt.id === id) || SHIPPING_OPTIONS[0];
}

export function getPaymentOption(id) {
  return PAYMENT_OPTIONS.find((opt) => opt.id === id) || PAYMENT_OPTIONS[0];
}

export function calculateCheckoutTotals({
  subtotal,
  shippingMethod,
  paymentMethod,
  installments = "1",
  couponDiscount = 0
}) {
  const shipping = getShippingOption(shippingMethod);
  const payment = getPaymentOption(paymentMethod);

  const shippingCost =
    shipping.freeAboveThreshold && subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : shipping.cost;
  const paymentDiscount = Math.round(subtotal * payment.discountRate);
  const safeCouponDiscount = Math.max(0, Math.round(Number(couponDiscount) || 0));
  const discount = Math.min(subtotal, paymentDiscount + safeCouponDiscount);
  const total = Math.max(0, subtotal - discount + shippingCost);
  const cuotas = payment.id === "tarjeta" ? Number(installments) || 1 : 1;

  return {
    subtotal,
    shipping,
    shippingCost,
    payment,
    paymentDiscount,
    couponDiscount: safeCouponDiscount,
    discount,
    total,
    cuotas,
    installmentAmount: Math.round(total / cuotas)
  };
}

