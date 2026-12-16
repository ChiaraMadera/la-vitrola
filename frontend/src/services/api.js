/* ==========================================================================
   La Vitrola — Capa de servicios (API REST Backend + respaldo local)
   Compatible con el backend Node.js + Express + SQLite en /api:
   - GET  /api/products
   - GET  /api/products/:id
   - POST /api/orders
   ========================================================================== */

import { INITIAL_PRODUCTS } from "../data/initialProducts";
import { formatDate } from "../utils/formatters";

function trimTrailingSlashes(value) {
  let end = value.length;
  while (end > 0 && value.charCodeAt(end - 1) === 47) {
    end -= 1;
  }
  return value.slice(0, end);
}

const API_BASE = trimTrailingSlashes(import.meta.env.VITE_API_URL || "/api");
const DATA_MODE = (import.meta.env.VITE_DATA_MODE || "auto").toLowerCase();

export const STORAGE_KEYS = {
  PRODUCTS: "la_vitrola_react_products_v1",
  CART: "la_vitrola_cart_v2",
  ORDERS: "la_vitrola_orders_v1",
  FAVORITES: "la_vitrola_favorites_v1"
};

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw);
  } catch {
    // Fallback silencioso si localStorage no está disponible
  }
  return fallback;
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignorar si el almacenamiento está restringido
  }
}

function normalizeImagePath(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url) || url.startsWith("/")) return url;
  return `/${url.replace(/^im[aá]genes\//i, "imagenes/")}`;
}

function normalizeLookupText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function findEditorialReference(raw) {
  const rawTitle = normalizeLookupText(raw.title ?? raw.nombre);
  const rawArtist = normalizeLookupText(raw.artist ?? raw.artista);

  return (
    INITIAL_PRODUCTS.find(
      (ref) =>
        normalizeLookupText(ref.nombre) === rawTitle &&
        (!rawArtist || normalizeLookupText(ref.artista) === rawArtist)
    ) || null
  );
}

/**
 * Adapta un producto del backend (`snake_case` en inglés) o local al modelo
 * unificado de la interfaz de La Vitrola.
 */
export function normalizeProduct(raw, index = 0) {
  const ref = findEditorialReference(raw);
  const condicionRaw = String(raw.condition ?? raw.condicion ?? "nuevo").toLowerCase();
  const condicion = condicionRaw === "vintage" ? "vintage" : "nuevo";
  const imageFromRaw = normalizeImagePath(raw.image_url ?? raw.imagen_url ?? "");
  const nombre = raw.title ?? raw.nombre ?? "Vinilo sin título";
  const artista = raw.artist ?? raw.artista ?? "Artista desconocido";
  const searchQuery = encodeURIComponent(`${artista} ${nombre}`.trim());

  return {
    id: Number(raw.id),
    ratingAvg: Number(raw.rating_avg ?? raw.ratingAvg ?? 0),
    reviewsCount: Number(raw.reviews_count ?? raw.reviewsCount ?? 0),
    nombre,
    artista,
    descripcion:
      raw.description ??
      raw.descripcion ??
      ref?.descripcion ??
      "Edición en vinilo seleccionada en La Vitrola.",
    condicion,
    genero: raw.genre_music ?? raw.genero ?? ref?.genero ?? "Vinilo",
    anio: Number(raw.year ?? raw.anio ?? ref?.anio ?? 2026),
    sello: raw.label ?? raw.sello ?? ref?.sello ?? "Edición de colección",
    formato: raw.format ?? raw.formato ?? ref?.formato ?? 'LP 12" · 33 RPM',
    precio: Number(raw.price ?? raw.precio ?? 0),
    stock: Number(raw.stock ?? 0),
    destacado: Boolean(raw.featured ?? raw.destacado ?? false),
    enArco: Boolean(raw.enArco ?? ref?.enArco ?? false),
    edicionClase: raw.edicionClase ?? ref?.edicionClase ?? "edition-classic",
    imagen_url: imageFromRaw || ref?.imagen_url || "/imagenes/Logo.png",
    audio_preview_url: raw.audio_preview_url ?? raw.audioPreviewUrl ?? ref?.audio_preview_url ?? "",
    spotify_url:
      raw.spotify_url ??
      raw.spotifyUrl ??
      ref?.spotify_url ??
      `https://open.spotify.com/search/${searchQuery}`,
    youtube_url:
      raw.youtube_url ??
      raw.youtubeUrl ??
      ref?.youtube_url ??
      `https://www.youtube.com/results?search_query=${searchQuery}+full+album`,
    canciones: Array.isArray(raw.canciones)
      ? raw.canciones
      : Array.isArray(ref?.canciones)
        ? ref.canciones
        : []
  };
}

function getLocalProducts() {
  const saved = readStorage(STORAGE_KEYS.PRODUCTS, null);
  if (Array.isArray(saved) && saved.length > 0) {
    return saved.map((item, idx) => normalizeProduct(item, idx));
  }
  const seeded = INITIAL_PRODUCTS.map((item) => ({ ...item }));
  writeStorage(STORAGE_KEYS.PRODUCTS, seeded);
  return seeded;
}

export function saveLocalProducts(products) {
  writeStorage(STORAGE_KEYS.PRODUCTS, products);
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Obtiene el catálogo desde el backend REST (`GET /api/products`).
 * Si `VITE_DATA_MODE=auto` y el backend no está encendido en local, cae
 * automáticamente al catálogo local para que la app siga operable.
 * Si `VITE_DATA_MODE=api`, no usa respaldo local y reporta el error real.
 */
export async function fetchProducts() {
  if (DATA_MODE === "local") {
    return { products: getLocalProducts(), source: "local", error: null };
  }

  try {
    const response = await fetchWithTimeout(`${API_BASE}/products`, {
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.products)
        ? payload.products
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

    if (list.length > 0 || DATA_MODE === "api") {
      return {
        products: list.map((item, idx) => normalizeProduct(item, idx)),
        source: "api",
        error: null
      };
    }

    return { products: getLocalProducts(), source: "local", error: null };
  } catch (err) {
    if (DATA_MODE === "api") {
      return {
        products: [],
        source: "api",
        error: err?.message || "No se pudo conectar con el servidor de productos."
      };
    }
    return { products: getLocalProducts(), source: "local", error: null };
  }
}

function filterAndPaginateLocally(products, { page, limit, q, condition, genre, sort, inStock }) {
  const term = String(q || "").trim().toLowerCase();
  const list = products.filter((p) => {
    if (condition && condition !== "todos" && p.condicion !== condition) return false;
    if (genre && genre !== "todos" && p.genero.toLowerCase() !== genre.toLowerCase()) return false;
    if (inStock && p.stock <= 0) return false;
    if (term) {
      const haystack = `${p.artista} ${p.nombre} ${p.sello} ${p.genero}`.toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    return true;
  });

  const sorted = [...list];
  switch (sort) {
    case "precio-asc":
      sorted.sort((a, b) => a.precio - b.precio);
      break;
    case "precio-desc":
      sorted.sort((a, b) => b.precio - a.precio);
      break;
    case "anio-desc":
      sorted.sort((a, b) => b.anio - a.anio);
      break;
    case "anio-asc":
      sorted.sort((a, b) => a.anio - b.anio);
      break;
    default:
      sorted.sort((a, b) => Number(b.destacado) - Number(a.destacado));
  }

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const offset = (safePage - 1) * limit;
  const genres = [...new Set(products.map((p) => p.genero))].sort((a, b) => a.localeCompare(b));

  return {
    items: sorted.slice(offset, offset + limit),
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
      hasNext: safePage < totalPages,
      hasPrev: safePage > 1
    },
    genres
  };
}

/**
 * Obtiene una página filtrada y ordenada del catálogo desde `GET /api/products?...`
 * (o aplica la misma paginación en memoria si `source === "local"`).
 */
export async function fetchCatalogPage({
  source,
  fallbackProducts = [],
  page = 1,
  limit = 6,
  q = "",
  condition = "todos",
  genre = "todos",
  sort = "destacados",
  inStock = false
}) {
  if (source !== "api") {
    return filterAndPaginateLocally(fallbackProducts, {
      page,
      limit,
      q,
      condition,
      genre,
      sort,
      inStock
    });
  }

  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  params.set("sort", sort || "destacados");
  if (condition && condition !== "todos") params.set("condition", condition);
  if (genre && genre !== "todos") params.set("genre", genre);
  if (q && q.trim()) params.set("q", q.trim());
  if (inStock) params.set("in_stock", "true");

  const response = await fetchWithTimeout(`${API_BASE}/products?${params.toString()}`, {
    headers: { Accept: "application/json" }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const payload = await response.json();
  const rawItems = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : [];
  const items = rawItems.map((item, idx) => normalizeProduct(item, idx));
  const pagination = payload?.pagination || {
    page: 1,
    limit,
    total: items.length,
    totalPages: 1,
    hasNext: false,
    hasPrev: false
  };
  const genres = Array.isArray(payload?.filters?.genres)
    ? payload.filters.genres
    : [...new Set(items.map((p) => p.genero))].sort((a, b) => a.localeCompare(b));

  return { items, pagination, genres };
}

/**
 * Obtiene el detalle actualizado de un vinilo desde `GET /api/products/:id`.
 */
export async function fetchProductById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return { product: null, source: DATA_MODE === "local" ? "local" : "api", notFound: true };
  }

  if (DATA_MODE === "local") {
    const found = getLocalProducts().find((item) => item.id === numericId) || null;
    return { product: found, source: "local", notFound: !found };
  }

  try {
    const response = await fetchWithTimeout(`${API_BASE}/products/${encodeURIComponent(numericId)}`, {
      headers: { Accept: "application/json" }
    });

    if (response.status === 404) {
      return { product: null, source: "api", notFound: true };
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();
    const rawProduct = payload?.product ?? payload?.data ?? payload;
    return {
      product: rawProduct ? normalizeProduct(rawProduct) : null,
      source: "api",
      notFound: !rawProduct
    };
  } catch (err) {
    if (DATA_MODE === "api") {
      throw err;
    }
    const found = getLocalProducts().find((item) => item.id === numericId) || null;
    return { product: found, source: "local", notFound: !found };
  }
}

const LOCAL_COUPONS = [
  { code: "VINILO10", discount_type: "percent", discount_value: 10, min_subtotal: 0 },
  { code: "VITROLA15", discount_type: "percent", discount_value: 15, min_subtotal: 100000 },
  { code: "BIENVENIDA", discount_type: "fixed", discount_value: 8000, min_subtotal: 50000 }
];

/**
 * Valida un cupón de descuento contra `POST /api/coupons/validate` (o reglas locales si source=local).
 */
export async function validateCoupon({ source, code, subtotal }) {
  const cleanCode = typeof code === "string" ? code.trim().toUpperCase() : "";
  if (!cleanCode) {
    throw new Error("Ingresá un código de cupón.");
  }

  if (source === "api") {
    const response = await fetchWithTimeout(
      `${API_BASE}/coupons/validate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({ code: cleanCode, subtotal })
      },
      5000
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.valid) {
      throw new Error(data?.message || data?.error || "El cupón no es válido.");
    }

    return {
      code: data.code,
      discountType: data.discount_type,
      discountValue: Number(data.discount_value),
      discountAmount: Number(data.discount_amount),
      minSubtotal: Number(data.min_subtotal || 0)
    };
  }

  const found = LOCAL_COUPONS.find((item) => item.code === cleanCode);
  if (!found) {
    throw new Error(`El cupón "${cleanCode}" no existe.`);
  }
  if (subtotal < found.min_subtotal) {
    throw new Error(
      `El cupón "${found.code}" requiere un mínimo de compra de $${found.min_subtotal.toLocaleString("es-AR")}.`
    );
  }
  const discountAmount =
    found.discount_type === "percent"
      ? Math.round(subtotal * (found.discount_value / 100))
      : Math.min(subtotal, found.discount_value);

  return {
    code: found.code,
    discountType: found.discount_type,
    discountValue: found.discount_value,
    discountAmount,
    minSubtotal: found.min_subtotal
  };
}

function normalizeOrderDetail(raw) {
  return {
    id: raw.id ?? null,
    codigo: raw.code ?? raw.codigo ?? "",
    fecha: formatDate(raw.created_at || raw.fecha || new Date()),
    cliente: raw.customer ?? raw.cliente ?? "",
    email: raw.email ?? "",
    envio: raw.shipping_method ?? raw.envio ?? "",
    direccion: raw.address ?? raw.direccion ?? "",
    pago: raw.payment_method ?? raw.pago ?? "",
    cupon: raw.coupon_code ?? raw.cupon ?? null,
    subtotal: Number(raw.subtotal ?? 0),
    descuento: Number(raw.discount ?? raw.descuento ?? 0),
    costo_envio: Number(raw.shipping_cost ?? raw.costo_envio ?? 0),
    total: Number(raw.total ?? 0),
    items: Array.isArray(raw.items)
      ? raw.items.map((item) => ({
          producto_id: item.product_id ?? item.producto_id,
          nombre: item.title ?? item.nombre ?? "Vinilo",
          artista: item.artist ?? item.artista ?? "",
          cantidad: Number(item.quantity ?? item.cantidad ?? 1),
          precio_unitario: Number(item.unit_price ?? item.precio_unitario ?? 0),
          subtotal: Number(item.subtotal ?? 0)
        }))
      : []
  };
}

/**
 * Consulta una orden por código (`GET /api/orders/:code`) o historial por email (`GET /api/orders?email=`).
 */
export async function lookupOrders({ source, query }) {
  const clean = String(query || "").trim();
  if (!clean) {
    throw new Error("Ingresá un código de orden (ej. VIT-482910) o tu email.");
  }

  const isEmail = clean.includes("@");

  if (source === "api") {
    const url = isEmail
      ? `${API_BASE}/orders?email=${encodeURIComponent(clean)}`
      : `${API_BASE}/orders/${encodeURIComponent(clean.replace(/^#/, "").toUpperCase())}`;

    const response = await fetchWithTimeout(url, {
      headers: { Accept: "application/json" }
    });
    const data = await response.json().catch(() => ({}));

    if (response.status === 404) {
      return [];
    }
    if (!response.ok) {
      throw new Error(data?.message || data?.error || "No se pudo consultar el pedido.");
    }

    const list = Array.isArray(data) ? data : [data];
    return list.map(normalizeOrderDetail);
  }

  const saved = readStorage(STORAGE_KEYS.ORDERS, []);
  const orders = Array.isArray(saved) ? saved : [];
  if (isEmail) {
    return orders
      .filter((order) => String(order.email || "").toLowerCase() === clean.toLowerCase())
      .map(normalizeOrderDetail);
  }
  const targetCode = clean.replace(/^#/, "").toUpperCase();
  return orders
    .filter((order) => String(order.codigo || "").toUpperCase() === targetCode)
    .map(normalizeOrderDetail);
}

/**
 * Registra una compra en `POST /api/orders` (cuando el backend está activo)
 * o descuenta stock y guarda la orden localmente en `localStorage`.
 */
export async function createOrder({ source, apiPayload, receiptDraft, currentProducts }) {
  if (source === "api") {
    const response = await fetchWithTimeout(
      `${API_BASE}/orders`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(apiPayload)
      },
      8000
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const serverMsg =
        data?.error || data?.message || "No se pudo registrar la compra en el servidor.";
      throw new Error(serverMsg);
    }

    const backendOrderId =
      data?.order_id ?? data?.id ?? data?.orderId ?? data?.order?.id ?? null;
    const codigo =
      data?.code ||
      (backendOrderId !== null
        ? `LV-${String(backendOrderId).padStart(4, "0")}`
        : `LV-${String(Date.now()).slice(-4)}`);
    const serverTotal = Number.isFinite(Number(data?.total))
      ? Number(data.total)
      : receiptDraft.total;
    const serverDiscount = Number.isFinite(Number(data?.discount))
      ? Number(data.discount)
      : receiptDraft.descuento;

    return {
      order: {
        ...receiptDraft,
        order_id: backendOrderId,
        codigo,
        cupon: data?.coupon_code ?? receiptDraft.cupon ?? null,
        descuento: serverDiscount,
        total: serverTotal,
        fecha: formatDate(data?.created_at || new Date())
      },
      updatedProducts: null
    };
  }

  // Modo local: validar y descontar stock en localStorage
  const nextProducts = currentProducts.map((p) => ({ ...p }));
  for (const item of receiptDraft.items) {
    const prod = nextProducts.find((p) => p.id === item.producto_id);
    if (!prod || prod.stock < item.cantidad) {
      throw new Error(`Stock insuficiente para ${item.nombre}. Revisá tu carrito.`);
    }
  }

  receiptDraft.items.forEach((item) => {
    const prod = nextProducts.find((p) => p.id === item.producto_id);
    if (prod) prod.stock -= item.cantidad;
  });

  saveLocalProducts(nextProducts);

  const orders = readStorage(STORAGE_KEYS.ORDERS, []);
  const nextNum = String((Array.isArray(orders) ? orders.length : 0) + 1).padStart(4, "0");
  const order = {
    ...receiptDraft,
    codigo: `LV-${nextNum}`,
    fecha: formatDate(new Date())
  };

  writeStorage(STORAGE_KEYS.ORDERS, [order, ...(Array.isArray(orders) ? orders : [])]);

  return { order, updatedProducts: nextProducts };
}


/**
 * Registra un aviso de reposición de stock (`POST /api/products/:id/stock-alert`).
 */
export async function subscribeStockAlert(productId, email) {
  const response = await fetchWithTimeout(
    `${API_BASE}/products/${encodeURIComponent(productId)}/stock-alert`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({ email })
    },
    8000
  );

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || data?.error || "No se pudo registrar el aviso.");
  }
  return data;
}

/**
 * Obtiene reseñas y promedio de calificación de un vinilo (`GET /api/products/:id/reviews`).
 */
export async function fetchProductReviews(productId) {
  const response = await fetchWithTimeout(
    `${API_BASE}/products/${encodeURIComponent(productId)}/reviews`,
    { headers: { Accept: "application/json" } }
  );

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "No se pudieron cargar las reseñas.");
  }

  return {
    reviews: Array.isArray(data?.reviews) ? data.reviews : [],
    summary: data?.summary || { count: 0, average: 0 }
  };
}

/**
 * Publica una reseña para un vinilo (`POST /api/products/:id/reviews`).
 */
export async function createProductReview(productId, reviewData) {
  const response = await fetchWithTimeout(
    `${API_BASE}/products/${encodeURIComponent(productId)}/reviews`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(reviewData)
    },
    8000
  );

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || data?.error || "No se pudo publicar la reseña.");
  }
  return data;
}
