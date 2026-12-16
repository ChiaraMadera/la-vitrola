import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createOrder,
  fetchProductById,
  fetchProducts,
  readStorage,
  STORAGE_KEYS,
  writeStorage
} from "../services/api";
import { FREE_SHIPPING_THRESHOLD } from "../utils/formatters";
import { useToast } from "./ToastContext";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [dataSource, setDataSource] = useState("local");

  const [cart, setCart] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.CART, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [favorites, setFavorites] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.FAVORITES, []);
    return Array.isArray(saved) ? saved.map(Number).filter(Number.isFinite) : [];
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.FAVORITES, favorites);
  }, [favorites]);

  const refreshProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const result = await fetchProducts();
      setProducts(result.products);
      setDataSource(result.source);
      setProductsError(result.error || "");
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      setLoadingProducts(true);
      const result = await fetchProducts();
      if (!active) return;
      setProducts(result.products);
      setDataSource(result.source);
      setProductsError(result.error || "");
      setLoadingProducts(false);
    }

    loadInitial().catch(() => {
      if (active) setLoadingProducts(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, cart);
  }, [cart]);

  // Mantiene el carrito sincronizado si cambia el stock en la base o en localStorage
  useEffect(() => {
    if (loadingProducts || products.length === 0) return;

    const productMap = new Map(products.map((p) => [p.id, p]));
    let changed = false;

    const synced = [];
    cart.forEach((entry) => {
      const product = productMap.get(Number(entry.productId));
      if (!product || product.stock <= 0) {
        changed = true;
        return;
      }
      const safeQty = Math.min(entry.cantidad, product.stock);
      if (safeQty !== entry.cantidad) changed = true;
      synced.push({ productId: product.id, cantidad: safeQty });
    });

    if (changed) {
      setCart(synced);
    }
  }, [products, loadingProducts, cart]);

  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products]
  );

  const cartMap = useMemo(() => {
    const map = new Map();
    cart.forEach((item) => map.set(Number(item.productId), item.cantidad));
    return map;
  }, [cart]);

  const enrichedCart = useMemo(() => {
    const items = [];
    cart.forEach((entry) => {
      const product = productMap.get(Number(entry.productId));
      if (!product || product.stock <= 0) return;
      const safeQty = Math.min(entry.cantidad, product.stock);
      if (safeQty > 0) {
        items.push({ product, cantidad: safeQty });
      }
    });

    const totalUnits = items.reduce((acc, item) => acc + item.cantidad, 0);
    const totalAmount = items.reduce((acc, item) => acc + item.product.precio * item.cantidad, 0);

    return {
      items,
      totalUnits,
      totalAmount,
      freeShipping: totalAmount >= FREE_SHIPPING_THRESHOLD
    };
  }, [cart, productMap]);

  const totalCartUnits = useMemo(
    () => cart.reduce((acc, item) => acc + item.cantidad, 0),
    [cart]
  );

  const getProductById = useCallback(
    (id) => productMap.get(Number(id)) || null,
    [productMap]
  );

  const loadProductById = useCallback(async (id) => {
    const result = await fetchProductById(id);
    if (result.product) {
      setProducts((prev) => {
        const exists = prev.some((item) => item.id === result.product.id);
        if (exists) {
          return prev.map((item) => (item.id === result.product.id ? result.product : item));
        }
        return [...prev, result.product];
      });
    }
    return result.product;
  }, []);

  const getCartQuantityFor = useCallback(
    (productId) => cartMap.get(Number(productId)) || 0,
    [cartMap]
  );

  const addToCart = useCallback(
    (productId, quantity = 1) => {
      const product = productMap.get(Number(productId));
      if (!product) return { ok: false, reason: "Producto no encontrado." };

      if (product.stock <= 0) {
        showToast("Este vinilo está agotado por el momento.", "warn");
        return { ok: false, reason: "Sin stock." };
      }

      const currentQty = cartMap.get(product.id) || 0;
      const targetQty = currentQty + quantity;

      if (targetQty > product.stock) {
        showToast(`Máximo stock disponible alcanzado (${product.stock} u.).`, "warn");
        return { ok: false, reason: "Supera stock." };
      }

      setCart((prev) => {
        const exists = prev.some((item) => item.productId === product.id);
        if (exists) {
          return prev.map((item) =>
            item.productId === product.id ? { ...item, cantidad: item.cantidad + quantity } : item
          );
        }
        return [...prev, { productId: product.id, cantidad: quantity }];
      });

      showToast(`Agregado al carrito: ${product.nombre}`);
      return { ok: true };
    },
    [productMap, cartMap, showToast]
  );

  const updateCartItemQty = useCallback(
    (productId, delta) => {
      const product = productMap.get(Number(productId));
      if (!product) return;

      const currentQty = cartMap.get(product.id) || 0;
      if (currentQty === 0) return;

      const nextQty = currentQty + delta;

      if (nextQty <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== product.id));
        showToast(`Eliminado del carrito: ${product.nombre}`);
        return;
      }

      if (nextQty > product.stock) {
        showToast(`Solo hay ${product.stock} unidades en stock.`, "warn");
        return;
      }

      setCart((prev) =>
        prev.map((item) =>
          item.productId === product.id ? { ...item, cantidad: nextQty } : item
        )
      );
    },
    [productMap, cartMap, showToast]
  );

  const removeFromCart = useCallback(
    (productId) => {
      const numericId = Number(productId);
      const product = productMap.get(numericId);
      setCart((prev) => prev.filter((item) => item.productId !== numericId));
      if (product) showToast(`Eliminado del carrito: ${product.nombre}`);
    },
    [productMap, showToast]
  );

  const clearCart = useCallback(
    (silent = false) => {
      setCart([]);
      if (!silent) showToast("Carrito vaciado.");
    },
    [showToast]
  );

  const completeOrder = useCallback(
    async ({ apiPayload, receiptDraft }) => {
      try {
        const result = await createOrder({
          source: dataSource,
          apiPayload,
          receiptDraft,
          currentProducts: products
        });

        if (result.updatedProducts) {
          setProducts(result.updatedProducts);
        } else {
          // Si se registró en el backend, refrescamos stock real desde la API
          await refreshProducts();
        }

        setCart([]);
        showToast(`Compra #${result.order.codigo} confirmada.`);
        return result.order;
      } catch (error) {
        if (dataSource === "api") {
          // Si falló (ej. 400 por stock desactualizado), refrescamos el stock real
          await refreshProducts();
        }
        throw error;
      }
    },
    [dataSource, products, refreshProducts, showToast]
  );

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const favoriteProducts = useMemo(
    () => products.filter((product) => favoriteSet.has(product.id)),
    [products, favoriteSet]
  );

  const isFavorite = useCallback(
    (productId) => favoriteSet.has(Number(productId)),
    [favoriteSet]
  );

  const toggleFavorite = useCallback(
    (productId) => {
      const numericId = Number(productId);
      const product = productMap.get(numericId);
      const exists = favoriteSet.has(numericId);

      setFavorites((prev) =>
        exists ? prev.filter((id) => id !== numericId) : [...prev, numericId]
      );

      if (product) {
        showToast(
          exists
            ? `Quitado de favoritos: ${product.nombre}`
            : `Guardado en favoritos: ${product.nombre}`
        );
      }
    },
    [favoriteSet, productMap, showToast]
  );

  const totalFavorites = favoriteProducts.length;

  const value = useMemo(
    () => ({
      products,
      loadingProducts,
      productsError,
      dataSource,
      cart,
      cartMap,
      enrichedCart,
      totalCartUnits,
      favorites,
      favoriteProducts,
      totalFavorites,
      isFavorite,
      toggleFavorite,
      getProductById,
      loadProductById,
      getCartQuantityFor,
      addToCart,
      updateCartItemQty,
      removeFromCart,
      clearCart,
      refreshProducts,
      completeOrder
    }),
    [
      products,
      loadingProducts,
      productsError,
      dataSource,
      cart,
      cartMap,
      enrichedCart,
      totalCartUnits,
      favorites,
      favoriteProducts,
      totalFavorites,
      isFavorite,
      toggleFavorite,
      getProductById,
      loadProductById,
      getCartQuantityFor,
      addToCart,
      updateCartItemQty,
      removeFromCart,
      clearCart,
      refreshProducts,
      completeOrder
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore debe usarse dentro de StoreProvider.");
  }
  return context;
}

