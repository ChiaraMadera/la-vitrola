/* ==========================================================================
   La Vitrola — Capa de servicios (API REST Backend + respaldo local)
   Compatible con el backend Node.js + Express + SQLite en /api:
   - GET  /api/products
   - GET  /api/products/:id
   - POST /api/orders
   ========================================================================== */

import { INITIAL_PRODUCTS } from "../data/initialProducts";
import { formatDate } from "../utils/formatters";

const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");
const DATA_MODE = (import.meta.env.VITE_DATA_MODE || "auto").toLowerCase();

export const STORAGE_KEYS = {
  PRODUCTS: "la_vitrola_react_products_v1",
  CART: "la_vitrola_cart_v2",
  ORDERS: "la_vitrola_orders_v1"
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

    return {
      order: {
        ...receiptDraft,
        order_id: backendOrderId,
        codigo,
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

