/* ==========================================================================
   La Vitrola — Lógica Frontend optimizada (lista para migrar a React)
   Maneja: estado en memoria + localStorage, catálogo, filtros con debounce,
   detalle con tracklist, carrito con control de stock y confirmación.
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    PRODUCTS: "la_vitrola_products_v6",
    CART: "la_vitrola_cart_v2",
    ORDERS: "la_vitrola_orders_v1"
  };

  const FREE_SHIPPING_THRESHOLD = 150000;
  const MAX_FEATURED = 5;
  const FEATURED_DOTS_COUNT = 4;

  const PRICE_FORMATTER = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  });

  const DATE_FORMATTER = new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short"
  });

  const HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  };

  const BAG_ICON_SVG = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path d="M6 7h12l-1 13H7L6 7z"></path>
      <path d="M9 7a3 3 0 0 1 6 0"></path>
    </svg>
  `.trim();

  /* ------------------------------------------------------------------------
     1. Utilidades generales
     ------------------------------------------------------------------------ */
  function formatPrice(value) {
    return PRICE_FORMATTER.format(value);
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
  }

  function debounce(fn, delayMs = 120) {
    let timerId = null;
    return (...args) => {
      clearTimeout(timerId);
      timerId = setTimeout(() => fn(...args), delayMs);
    };
  }

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
    } catch (_) {
      // fallback si localStorage no está disponible
    }
    return fallback;
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // ignorar si el almacenamiento está restringido
    }
  }

  function showToast(message, variant = "default") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = variant === "warn" ? "toast toast-warn" : "toast";
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add("show"));

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 250);
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     2. Capa de datos y estado con caché en memoria (equivalente a Context)
     ------------------------------------------------------------------------ */
  let productsCache = null;
  let cartCache = null;

  function getProducts() {
    if (productsCache) return productsCache;

    const saved = readStorage(STORAGE_KEYS.PRODUCTS, null);
    if (Array.isArray(saved) && saved.length > 0) {
      productsCache = saved;
      return productsCache;
    }

    productsCache = (window.LA_VITROLA_INITIAL_PRODUCTS || []).map((p) => ({ ...p }));
    writeStorage(STORAGE_KEYS.PRODUCTS, productsCache);
    return productsCache;
  }

  function saveProducts(products) {
    productsCache = products;
    writeStorage(STORAGE_KEYS.PRODUCTS, products);
  }

  function getProductById(id) {
    const numericId = Number(id);
    return getProducts().find((p) => p.id === numericId) || null;
  }

  function getCart() {
    if (cartCache) return cartCache;
    const saved = readStorage(STORAGE_KEYS.CART, []);
    cartCache = Array.isArray(saved) ? saved : [];
    return cartCache;
  }

  function saveCart(cart) {
    cartCache = cart;
    writeStorage(STORAGE_KEYS.CART, cart);
    updateNavbarCartCount();
  }

  function getCartMap() {
    const map = new Map();
    getCart().forEach((item) => map.set(item.productId, item.cantidad));
    return map;
  }

  function getCartQuantityFor(productId) {
    const item = getCart().find((i) => i.productId === Number(productId));
    return item ? item.cantidad : 0;
  }

  function getTotalCartUnits() {
    return getCart().reduce((acc, item) => acc + item.cantidad, 0);
  }

  function getEnrichedCart() {
    const productMap = new Map(getProducts().map((p) => [p.id, p]));
    const rawCart = getCart();
    const items = [];
    let needsSync = false;

    rawCart.forEach((entry) => {
      const product = productMap.get(entry.productId);
      if (!product || product.stock <= 0) {
        needsSync = true;
        return;
      }
      const safeQty = Math.min(entry.cantidad, product.stock);
      if (safeQty !== entry.cantidad) needsSync = true;
      items.push({ product, cantidad: safeQty });
    });

    if (needsSync) {
      saveCart(items.map((i) => ({ productId: i.product.id, cantidad: i.cantidad })));
    }

    const totalUnits = items.reduce((acc, i) => acc + i.cantidad, 0);
    const totalAmount = items.reduce((acc, i) => acc + i.product.precio * i.cantidad, 0);

    return {
      items,
      totalUnits,
      totalAmount,
      freeShipping: totalAmount >= FREE_SHIPPING_THRESHOLD
    };
  }

  function addToCart(productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product) return { ok: false, reason: "Producto no encontrado." };

    if (product.stock <= 0) {
      showToast("Este vinilo está agotado por el momento.", "warn");
      return { ok: false, reason: "Sin stock." };
    }

    const cart = getCart().map((item) => ({ ...item }));
    const existing = cart.find((item) => item.productId === product.id);
    const targetQty = (existing ? existing.cantidad : 0) + quantity;

    if (targetQty > product.stock) {
      showToast(`Máximo stock disponible alcanzado (${product.stock} u.).`, "warn");
      return { ok: false, reason: "Supera stock." };
    }

    if (existing) {
      existing.cantidad = targetQty;
    } else {
      cart.push({ productId: product.id, cantidad: quantity });
    }

    saveCart(cart);
    showToast(`Agregado al carrito: ${product.nombre}`);
    return { ok: true };
  }

  function updateCartItemQty(productId, delta) {
    const product = getProductById(productId);
    if (!product) return;

    const cart = getCart().map((item) => ({ ...item }));
    const index = cart.findIndex((item) => item.productId === product.id);
    if (index === -1) return;

    const nextQty = cart[index].cantidad + delta;

    if (nextQty <= 0) {
      cart.splice(index, 1);
      saveCart(cart);
      showToast(`Eliminado del carrito: ${product.nombre}`);
      return;
    }

    if (nextQty > product.stock) {
      showToast(`Solo hay ${product.stock} unidades en stock.`, "warn");
      return;
    }

    cart[index].cantidad = nextQty;
    saveCart(cart);
  }

  function removeFromCart(productId) {
    const product = getProductById(productId);
    const numericId = Number(productId);
    const cart = getCart().filter((item) => item.productId !== numericId);
    saveCart(cart);
    if (product) showToast(`Eliminado del carrito: ${product.nombre}`);
  }

  function clearCart() {
    saveCart([]);
  }

  function getOrders() {
    const saved = readStorage(STORAGE_KEYS.ORDERS, []);
    return Array.isArray(saved) ? saved : [];
  }

  function saveOrder(order) {
    const orders = getOrders();
    orders.unshift(order);
    writeStorage(STORAGE_KEYS.ORDERS, orders);
  }

  /* ------------------------------------------------------------------------
     3. Componentes visuales reutilizables (futuros componentes React)
     ------------------------------------------------------------------------ */
  function renderStockIndicator(stock) {
    if (stock <= 0) {
      return '<span class="stock-label stock-out"><span class="stock-dot"></span>Sin stock</span>';
    }
    if (stock <= 2) {
      return `<span class="stock-label stock-low"><span class="stock-dot"></span>¡Últimas ${stock} u.!</span>`;
    }
    return `<span class="stock-label stock-ok"><span class="stock-dot"></span>Stock: ${stock} u.</span>`;
  }

  function renderConditionBadge(condicion) {
    return condicion === "vintage"
      ? '<span class="badge badge-vintage">Vintage</span>'
      : '<span class="badge badge-nuevo">Nuevo</span>';
  }

  function renderProductCard(product, cartMap) {
    const inCart = cartMap ? cartMap.get(product.id) || 0 : getCartQuantityFor(product.id);
    const soldOut = product.stock <= 0;
    const atLimit = !soldOut && inCart >= product.stock;

    let addBtnLabel = "Añadir";
    if (soldOut) addBtnLabel = "Agotado";
    else if (atLimit) addBtnLabel = "Máx. stock";

    return `
      <article class="vinyl-card ${soldOut ? "is-sold-out" : ""}" data-product-id="${product.id}">
        <div class="vinyl-stage">
          <div class="vinyl-card-badges">
            ${soldOut ? '<span class="badge badge-agotado">Agotado</span>' : renderConditionBadge(product.condicion)}
            <span class="vinyl-genre-tag">${escapeHTML(product.genero)} · ${product.anio}</span>
          </div>

          <a href="producto.html?id=${product.id}" class="vinyl-pack" aria-label="Ver detalle de ${escapeHTML(product.nombre)}">
            <div class="vinyl-sleeve-cover">
              <img src="${product.imagen_url}" alt="Portada de ${escapeHTML(product.nombre)} - ${escapeHTML(product.artista)}" loading="lazy" />
            </div>
            <div class="vinyl-disc-peek ${product.edicionClase || "edition-classic"}" aria-hidden="true"></div>
          </a>
        </div>

        <div class="vinyl-card-body">
          <div class="vinyl-artist">${escapeHTML(product.artista)}</div>
          <h3 class="vinyl-title">
            <a href="producto.html?id=${product.id}">${escapeHTML(product.nombre)}</a>
          </h3>
          <p class="vinyl-desc">${escapeHTML(product.descripcion)}</p>

          <div class="vinyl-meta-row">
            <span class="vinyl-price tabular-nums">${formatPrice(product.precio)}</span>
            ${renderStockIndicator(product.stock)}
          </div>

          <div class="vinyl-card-actions">
            <a href="producto.html?id=${product.id}" class="btn btn-outline btn-sm">Ver detalle</a>
            <button
              type="button"
              class="btn btn-primary btn-sm js-add-to-cart"
              data-id="${product.id}"
              ${soldOut || atLimit ? "disabled" : ""}
            >
              ${BAG_ICON_SVG}
              <span>${addBtnLabel}</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  /* ------------------------------------------------------------------------
     4. Navbar compartida
     ------------------------------------------------------------------------ */
  function updateNavbarCartCount() {
    const badge = document.getElementById("cart-count");
    if (badge) badge.textContent = String(getTotalCartUnits());
  }

  function initSharedChrome() {
    updateNavbarCartCount();

    const searchForms = document.querySelectorAll(".js-nav-search-form");
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get("q") || "";

    searchForms.forEach((form) => {
      const input = form.querySelector(".js-nav-search-input");
      if (!input) return;

      if (initialQuery) input.value = initialQuery;

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const query = input.value.trim();
        window.location.href = query ? `catalogo.html?q=${encodeURIComponent(query)}` : "catalogo.html";
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Página Inicio (`index.html`)
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const arcContainer = document.getElementById("hero-arc");
    const featuredGrid = document.getElementById("featured-grid");
    const prevBtn = document.getElementById("featured-prev");
    const nextBtn = document.getElementById("featured-next");
    const dotsContainer = document.getElementById("featured-dots");

    if (arcContainer) {
      const arcProducts = getProducts().filter((p) => p.enArco).slice(0, 5);
      arcContainer.innerHTML = arcProducts
        .map(
          (product) => `
            <a href="producto.html?id=${product.id}" class="arc-item" aria-label="${escapeHTML(product.nombre)} de ${escapeHTML(product.artista)}">
              <div class="arc-frame">
                <img src="${product.imagen_url}" alt="${escapeHTML(product.nombre)}" />
                <div class="arc-tooltip">
                  <strong>${escapeHTML(product.artista)}</strong>
                  <span>${escapeHTML(product.nombre)}</span>
                </div>
              </div>
            </a>
          `
        )
        .join("");
    }

    let scrollTicking = false;

    function getCarouselStep() {
      if (!featuredGrid) return 360;
      const firstCard = featuredGrid.querySelector(".vinyl-card");
      if (!firstCard) return 360;
      const gap = parseFloat(getComputedStyle(featuredGrid).gap) || 24;
      return firstCard.getBoundingClientRect().width + gap;
    }

    function updateCarouselControls() {
      scrollTicking = false;
      if (!featuredGrid) return;

      const maxScroll = Math.max(0, featuredGrid.scrollWidth - featuredGrid.clientWidth);
      const scrollLeft = featuredGrid.scrollLeft;

      if (prevBtn) prevBtn.disabled = scrollLeft <= 4;
      if (nextBtn) nextBtn.disabled = scrollLeft >= maxScroll - 4;

      if (dotsContainer) {
        const dots = dotsContainer.querySelectorAll(".carousel-dot");
        const activeIndex =
          maxScroll > 0 && dots.length > 1
            ? Math.round((scrollLeft / maxScroll) * (dots.length - 1))
            : 0;

        dots.forEach((dot, idx) => dot.classList.toggle("active", idx === activeIndex));
      }
    }

    function scheduleControlsUpdate() {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(updateCarouselControls);
    }

    function renderFeatured(resetScroll = false) {
      if (!featuredGrid) return;
      const list = getProducts().filter((p) => p.destacado).slice(0, MAX_FEATURED);
      const cartMap = getCartMap();

      const endCtaCard = `
        <article class="carousel-cta-card" aria-label="Ver catálogo completo">
          <div class="carousel-cta-disc" aria-hidden="true"></div>
          <span class="carousel-cta-eyebrow">Más vinilos en stock</span>
          <h3>¿Querés explorar toda la colección?</h3>
          <p>Descubrí todas las ediciones vintage y lanzamientos nuevos filtrando por género o artista.</p>
          <a href="catalogo.html" class="btn btn-accent">Ver catálogo completo →</a>
        </article>
      `;

      featuredGrid.innerHTML = list.map((p) => renderProductCard(p, cartMap)).join("") + endCtaCard;

      if (dotsContainer) {
        dotsContainer.innerHTML = Array.from(
          { length: FEATURED_DOTS_COUNT },
          (_, idx) => `
            <button
              type="button"
              class="carousel-dot ${idx === 0 ? "active" : ""}"
              data-index="${idx}"
              aria-label="Ir a la vista ${idx + 1} del carrusel"
            >${idx + 1}</button>
          `
        ).join("");
      }

      if (resetScroll) featuredGrid.scrollTo({ left: 0, behavior: "auto" });
      scheduleControlsUpdate();
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (featuredGrid) featuredGrid.scrollBy({ left: -getCarouselStep(), behavior: "smooth" });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (featuredGrid) featuredGrid.scrollBy({ left: getCarouselStep(), behavior: "smooth" });
      });
    }

    if (dotsContainer) {
      dotsContainer.addEventListener("click", (e) => {
        const dot = e.target.closest(".carousel-dot");
        if (!dot || !featuredGrid) return;
        const idx = Number(dot.dataset.index);
        const maxScroll = Math.max(0, featuredGrid.scrollWidth - featuredGrid.clientWidth);
        const targetLeft =
          FEATURED_DOTS_COUNT > 1 ? (idx / (FEATURED_DOTS_COUNT - 1)) * maxScroll : 0;
        featuredGrid.scrollTo({ left: targetLeft, behavior: "smooth" });
      });
    }

    if (featuredGrid) {
      featuredGrid.addEventListener("scroll", scheduleControlsUpdate, { passive: true });

      featuredGrid.addEventListener("click", (e) => {
        const btn = e.target.closest(".js-add-to-cart");
        if (!btn) return;
        const savedScroll = featuredGrid.scrollLeft;
        const result = addToCart(btn.dataset.id, 1);
        if (result.ok) {
          renderFeatured(false);
          featuredGrid.scrollLeft = savedScroll;
          scheduleControlsUpdate();
        }
      });
    }

    window.addEventListener("resize", debounce(updateCarouselControls, 100));

    renderFeatured(true);
  }

  /* ------------------------------------------------------------------------
     6. Página Catálogo (`catalogo.html`)
     ------------------------------------------------------------------------ */
  function initCatalogPage() {
    const grid = document.getElementById("catalog-grid");
    const countEl = document.getElementById("catalog-count");
    const conditionGroup = document.getElementById("catalog-condition-pills");
    const artistInput = document.getElementById("filter-artist");
    const genreSelect = document.getElementById("filter-genre");
    const sortSelect = document.getElementById("filter-sort");
    const clearBtn = document.getElementById("clear-filters-btn");

    if (genreSelect) {
      const fragment = document.createDocumentFragment();
      const genres = [...new Set(getProducts().map((p) => p.genero))].sort((a, b) => a.localeCompare(b));
      genres.forEach((genre) => {
        const opt = document.createElement("option");
        opt.value = genre;
        opt.textContent = genre;
        fragment.appendChild(opt);
      });
      genreSelect.appendChild(fragment);
    }

    const params = new URLSearchParams(window.location.search);
    const state = {
      condicion: ["vintage", "nuevo"].includes(params.get("condicion")) ? params.get("condicion") : "todos",
      query: params.get("q") || "",
      genero: "todos",
      sort: "destacados"
    };

    if (artistInput && state.query) artistInput.value = state.query;

    function syncConditionUI() {
      if (!conditionGroup) return;
      conditionGroup.querySelectorAll(".filter-pill").forEach((pill) => {
        const isActive = pill.dataset.condicion === state.condicion;
        pill.classList.toggle("active", isActive);
        pill.setAttribute("aria-pressed", String(isActive));
      });
    }

    function applyFiltersAndRender() {
      const currentProducts = getProducts();
      const term = state.query.trim().toLowerCase();

      const filtered = currentProducts.filter((p) => {
        if (state.condicion !== "todos" && p.condicion !== state.condicion) return false;
        if (state.genero !== "todos" && p.genero !== state.genero) return false;
        if (term) {
          const haystack = `${p.artista} ${p.nombre} ${p.sello} ${p.genero}`.toLowerCase();
          if (!haystack.includes(term)) return false;
        }
        return true;
      });

      switch (state.sort) {
        case "precio-asc":
          filtered.sort((a, b) => a.precio - b.precio);
          break;
        case "precio-desc":
          filtered.sort((a, b) => b.precio - a.precio);
          break;
        case "anio-desc":
          filtered.sort((a, b) => b.anio - a.anio);
          break;
        case "anio-asc":
          filtered.sort((a, b) => a.anio - b.anio);
          break;
        default:
          filtered.sort((a, b) => Number(b.destacado) - Number(a.destacado));
      }

      if (countEl) {
        countEl.textContent = `Mostrando ${filtered.length} de ${currentProducts.length} vinilos`;
      }

      if (!grid) return;

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-vinyl" aria-hidden="true"></div>
            <h3>No encontramos vinilos con esos filtros</h3>
            <p>Probá con otro artista, género o limpiá los filtros para ver todo el catálogo de La Vitrola.</p>
            <button type="button" class="btn btn-primary js-reset-filters">Ver todos los vinilos</button>
          </div>
        `;
        return;
      }

      const cartMap = getCartMap();
      grid.innerHTML = filtered.map((p) => renderProductCard(p, cartMap)).join("");
    }

    function resetFilters() {
      state.condicion = "todos";
      state.query = "";
      state.genero = "todos";
      state.sort = "destacados";

      if (artistInput) artistInput.value = "";
      if (genreSelect) genreSelect.value = "todos";
      if (sortSelect) sortSelect.value = "destacados";

      syncConditionUI();
      applyFiltersAndRender();
    }

    if (conditionGroup) {
      conditionGroup.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-pill");
        if (!btn) return;
        state.condicion = btn.dataset.condicion || "todos";
        syncConditionUI();
        applyFiltersAndRender();
      });
    }

    if (artistInput) {
      artistInput.addEventListener(
        "input",
        debounce(() => {
          state.query = artistInput.value;
          applyFiltersAndRender();
        }, 120)
      );
    }

    if (genreSelect) {
      genreSelect.addEventListener("change", () => {
        state.genero = genreSelect.value;
        applyFiltersAndRender();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        state.sort = sortSelect.value;
        applyFiltersAndRender();
      });
    }

    if (clearBtn) clearBtn.addEventListener("click", resetFilters);

    if (grid) {
      grid.addEventListener("click", (e) => {
        if (e.target.closest(".js-reset-filters")) {
          resetFilters();
          return;
        }
        const btn = e.target.closest(".js-add-to-cart");
        if (!btn) return;
        const result = addToCart(btn.dataset.id, 1);
        if (result.ok) applyFiltersAndRender();
      });
    }

    syncConditionUI();
    applyFiltersAndRender();
  }

  /* ------------------------------------------------------------------------
     7. Página Detalle del Producto (`producto.html`)
     ------------------------------------------------------------------------ */
  function initProductDetailPage() {
    const container = document.getElementById("product-detail-container");
    const relatedGrid = document.getElementById("related-grid");
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");

    const allProducts = getProducts();
    const product = idParam ? getProductById(idParam) : allProducts[0];

    if (!product || !container) {
      if (container) {
        container.innerHTML = `
          <section class="section">
            <div class="container">
              <div class="empty-state">
                <div class="empty-state-vinyl" aria-hidden="true"></div>
                <h3>Vinilo no encontrado</h3>
                <p>El disco que buscás no existe o fue retirado del catálogo.</p>
                <a href="catalogo.html" class="btn btn-primary">Volver al catálogo</a>
              </div>
            </div>
          </section>
        `;
      }
      const relatedSec = document.getElementById("related-section");
      if (relatedSec) relatedSec.hidden = true;
      return;
    }

    document.title = `${product.nombre} — La Vitrola`;

    let selectedQty = 1;

    function renderTracklist(canciones) {
      if (!Array.isArray(canciones) || canciones.length === 0) return "";

      let trackCounter = 0;
      const totalTracks = canciones.reduce((acc, side) => acc + side.pistas.length, 0);

      const sidesHTML = canciones
        .map((side) => {
          const songsHTML = side.pistas
            .map((song) => {
              trackCounter += 1;
              return `
                <li class="tracklist-song">
                  <span class="tracklist-num tabular-nums">${String(trackCounter).padStart(2, "0")}</span>
                  <span class="tracklist-name">${escapeHTML(song)}</span>
                </li>
              `;
            })
            .join("");

          return `
            <div class="tracklist-side">
              <div class="tracklist-side-head">
                <span class="tracklist-side-title">${escapeHTML(side.lado)}</span>
              </div>
              <ol class="tracklist-songs">${songsHTML}</ol>
            </div>
          `;
        })
        .join("");

      return `
        <section class="tracklist-ledger" aria-label="Lista de canciones">
          <div class="dossier-head">
            <div>
              <span class="section-eyebrow">Contraportada</span>
              <h2>Lista de canciones</h2>
            </div>
            <span class="results-counter tabular-nums">
              ${totalTracks} ${totalTracks === 1 ? "pista" : "pistas"}
            </span>
          </div>
          <div class="tracklist-sides">${sidesHTML}</div>
        </section>
      `;
    }

    function renderDetail() {
      const freshProduct = getProductById(product.id);
      const inCart = getCartQuantityFor(freshProduct.id);
      const remaining = Math.max(0, freshProduct.stock - inCart);

      if (selectedQty > remaining && remaining > 0) selectedQty = remaining;
      if (remaining === 0) selectedQty = 1;

      const canAdd = freshProduct.stock > 0 && remaining > 0;

      container.innerHTML = `
        <section class="detail-showcase">
          <div class="container">
            <div class="detail-topbar">
              <a href="catalogo.html" class="detail-back-link">← Volver al catálogo</a>
              <nav class="breadcrumb detail-breadcrumb" aria-label="Ruta">
                <a href="index.html">Inicio</a>
                <span>/</span>
                <a href="catalogo.html">Catálogo</a>
                <span>/</span>
                <span>${escapeHTML(freshProduct.genero)}</span>
              </nav>
            </div>

            <div class="detail-hero-grid">
              <div class="detail-stage">
                <div class="detail-vinyl-pack">
                  <div class="vinyl-sleeve-cover detail-sleeve-cover">
                    <img src="${freshProduct.imagen_url}" alt="Portada de ${escapeHTML(freshProduct.nombre)}" />
                  </div>
                  <div class="vinyl-disc-peek ${freshProduct.edicionClase || "edition-classic"}" aria-hidden="true"></div>
                </div>
              </div>

              <div class="detail-editorial">
                <div class="detail-badges">
                  ${freshProduct.stock <= 0 ? '<span class="badge badge-agotado">Agotado</span>' : renderConditionBadge(freshProduct.condicion)}
                  <span class="detail-meta-inline">${escapeHTML(freshProduct.genero)} · ${freshProduct.anio}</span>
                </div>

                <p class="detail-artist">${escapeHTML(freshProduct.artista)}</p>
                <h1 class="detail-title">${escapeHTML(freshProduct.nombre)}</h1>
                <p class="detail-description">${escapeHTML(freshProduct.descripcion)}</p>

                <div class="detail-buy-bar">
                  <div class="detail-buy-top">
                    <div>
                      <span class="detail-buy-label">Precio de lista</span>
                      <div class="detail-price tabular-nums">${formatPrice(freshProduct.precio)}</div>
                    </div>
                    <div class="detail-buy-stock">
                      ${renderStockIndicator(freshProduct.stock)}
                    </div>
                  </div>

                  ${
                    inCart > 0
                      ? `<div class="detail-cart-note">
                           Ya tenés <strong>${inCart}</strong> ${inCart === 1 ? "unidad" : "unidades"} en tu carrito${
                             remaining > 0 ? ` · Podés sumar hasta ${remaining} más.` : " · Alcanzaste el stock máximo."
                           }
                         </div>`
                      : ""
                  }

                  <div class="purchase-controls">
                    <div class="qty-stepper detail-stepper" aria-label="Selector de cantidad">
                      <button type="button" class="qty-btn js-detail-minus" ${!canAdd || selectedQty <= 1 ? "disabled" : ""} aria-label="Restar unidad">−</button>
                      <span class="qty-value tabular-nums">${canAdd ? selectedQty : 0}</span>
                      <button type="button" class="qty-btn js-detail-plus" ${!canAdd || selectedQty >= remaining ? "disabled" : ""} aria-label="Sumar unidad">+</button>
                    </div>

                    <button type="button" class="btn btn-accent detail-add-cta js-detail-add" ${!canAdd ? "disabled" : ""}>
                      ${freshProduct.stock <= 0 ? "Sin stock disponible" : remaining <= 0 ? "Stock máximo en carrito" : "Añadir al carrito"}
                    </button>

                    <a href="carrito.html" class="btn detail-cart-link" aria-label="Ir al carrito de compras">
                      Ver carrito
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="section detail-dossier-section">
          <div class="container">
            <div class="detail-dossier-grid">
              <aside class="liner-notes" aria-label="Ficha técnica de la edición">
                <div class="dossier-head">
                  <div>
                    <span class="section-eyebrow">Edición</span>
                    <h2>Ficha técnica</h2>
                  </div>
                </div>

                <dl class="liner-notes-list">
                  <div class="liner-row">
                    <dt>Artista</dt>
                    <dd>${escapeHTML(freshProduct.artista)}</dd>
                  </div>
                  <div class="liner-row">
                    <dt>Condición</dt>
                    <dd>${freshProduct.condicion === "vintage" ? "Vinilo Vintage" : "Vinilo Nuevo"}</dd>
                  </div>
                  <div class="liner-row">
                    <dt>Año</dt>
                    <dd class="tabular-nums">${freshProduct.anio}</dd>
                  </div>
                  <div class="liner-row">
                    <dt>Género</dt>
                    <dd>${escapeHTML(freshProduct.genero)}</dd>
                  </div>
                  <div class="liner-row">
                    <dt>Sello</dt>
                    <dd>${escapeHTML(freshProduct.sello)}</dd>
                  </div>
                  <div class="liner-row">
                    <dt>Formato</dt>
                    <dd>${escapeHTML(freshProduct.formato)}</dd>
                  </div>
                </dl>

                <p class="liner-guarantee">
                  Envío protegido con empaquetado reforzado anti-golpes y control de calidad previo al despacho.
                </p>
              </aside>

              ${renderTracklist(freshProduct.canciones)}
            </div>
          </div>
        </section>
      `;
    }

    function renderRelated() {
      if (!relatedGrid) return;
      const others = getProducts()
        .filter((p) => p.id !== product.id)
        .sort((a, b) => {
          const scoreA = (a.genero === product.genero ? 2 : 0) + (a.condicion === product.condicion ? 1 : 0);
          const scoreB = (b.genero === product.genero ? 2 : 0) + (b.condicion === product.condicion ? 1 : 0);
          return scoreB - scoreA;
        })
        .slice(0, 3);

      const cartMap = getCartMap();
      relatedGrid.innerHTML = others.map((p) => renderProductCard(p, cartMap)).join("");
    }

    // Delegación única de eventos para la ficha de producto
    container.addEventListener("click", (e) => {
      const freshProduct = getProductById(product.id);
      if (!freshProduct) return;
      const remaining = Math.max(0, freshProduct.stock - getCartQuantityFor(freshProduct.id));

      if (e.target.closest(".js-detail-minus") && selectedQty > 1) {
        selectedQty -= 1;
        renderDetail();
      } else if (e.target.closest(".js-detail-plus") && selectedQty < remaining) {
        selectedQty += 1;
        renderDetail();
      } else if (e.target.closest(".js-detail-add")) {
        const res = addToCart(freshProduct.id, selectedQty);
        if (res.ok) {
          selectedQty = 1;
          renderDetail();
          renderRelated();
        }
      }
    });

    if (relatedGrid) {
      relatedGrid.addEventListener("click", (e) => {
        const btn = e.target.closest(".js-add-to-cart");
        if (!btn) return;
        const result = addToCart(btn.dataset.id, 1);
        if (result.ok) {
          renderRelated();
          renderDetail();
        }
      });
    }

    renderDetail();
    renderRelated();
  }

  /* ------------------------------------------------------------------------
     8. Página Carrito (`carrito.html`)
     ------------------------------------------------------------------------ */
  function initCartPage() {
    const container = document.getElementById("cart-container");
    if (!container) return;

    function renderCart() {
      const { items, totalUnits, totalAmount, freeShipping } = getEnrichedCart();

      if (items.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-vinyl" aria-hidden="true"></div>
            <h3>Tu carrito está vacío</h3>
            <p>Todavía no agregaste ningún vinilo. Explorá nuestras ediciones vintage y lanzamientos nuevos.</p>
            <a href="catalogo.html" class="btn btn-primary">Explorar catálogo</a>
          </div>
        `;
        return;
      }

      const listHTML = items
        .map(({ product, cantidad }) => {
          const subtotal = product.precio * cantidad;
          const atMax = cantidad >= product.stock;

          return `
            <article class="cart-item">
              <a href="producto.html?id=${product.id}" class="cart-item-thumb ${product.edicionClase || "edition-classic"}">
                <img src="${product.imagen_url}" alt="${escapeHTML(product.nombre)}" />
              </a>

              <div class="cart-item-info">
                <div class="cart-item-sub">${escapeHTML(product.artista)} · ${escapeHTML(product.genero)}</div>
                <h3><a href="producto.html?id=${product.id}">${escapeHTML(product.nombre)}</a></h3>
                <div class="cart-item-meta">
                  ${renderConditionBadge(product.condicion)}
                  <span class="tabular-nums">Precio unitario: <strong>${formatPrice(product.precio)}</strong></span>
                  <span class="mono cart-item-stock">(Stock: ${product.stock})</span>
                </div>
                ${atMax ? '<div class="cart-stock-warn">Máximo stock disponible alcanzado</div>' : ""}
              </div>

              <div class="cart-item-right">
                <span class="cart-item-subtotal tabular-nums">${formatPrice(subtotal)}</span>
                <div class="cart-item-controls">
                  <div class="qty-stepper">
                    <button type="button" class="qty-btn js-cart-dec" data-id="${product.id}" aria-label="Disminuir cantidad">−</button>
                    <span class="qty-value tabular-nums">${cantidad}</span>
                    <button type="button" class="qty-btn js-cart-inc" data-id="${product.id}" ${atMax ? "disabled" : ""} aria-label="Aumentar cantidad">+</button>
                  </div>
                  <button type="button" class="btn btn-ghost btn-sm js-cart-remove" data-id="${product.id}" aria-label="Eliminar ${escapeHTML(product.nombre)}">
                    Eliminar
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join("");

      container.innerHTML = `
        <div class="cart-layout">
          <div class="cart-list">${listHTML}</div>

          <aside class="summary-card" aria-label="Resumen de compra">
            <h2>Resumen del pedido</h2>
            <div class="summary-row">
              <span>Discos seleccionados</span>
              <strong class="tabular-nums">${totalUnits} ${totalUnits === 1 ? "vinilo" : "vinilos"}</strong>
            </div>
            <div class="summary-row">
              <span>Subtotal</span>
              <strong class="tabular-nums">${formatPrice(totalAmount)}</strong>
            </div>
            <div class="summary-row">
              <span>Envío estimado</span>
              <strong>${freeShipping ? "Gratis" : "A coordinar"}</strong>
            </div>

            <div class="summary-total">
              <span>Total</span>
              <span class="tabular-nums">${formatPrice(totalAmount)}</span>
            </div>

            <div class="summary-actions">
              <a href="checkout.html" class="btn btn-accent">Continuar a la compra →</a>
              <button type="button" class="btn btn-ghost btn-sm js-clear-cart">Vaciar carrito</button>
            </div>
          </aside>
        </div>
      `;
    }

    container.addEventListener("click", (e) => {
      if (e.target.closest(".js-clear-cart")) {
        clearCart();
        showToast("Carrito vaciado.");
        renderCart();
        return;
      }

      const incBtn = e.target.closest(".js-cart-inc");
      const decBtn = e.target.closest(".js-cart-dec");
      const remBtn = e.target.closest(".js-cart-remove");

      if (incBtn) {
        updateCartItemQty(incBtn.dataset.id, 1);
        renderCart();
      } else if (decBtn) {
        updateCartItemQty(decBtn.dataset.id, -1);
        renderCart();
      } else if (remBtn) {
        removeFromCart(remBtn.dataset.id);
        renderCart();
      }
    });

    renderCart();
  }

  /* ------------------------------------------------------------------------
     9. Página Checkout por pasos: Envío → Pago → Confirmar → Comprobante
     ------------------------------------------------------------------------ */
  function initCheckoutPage() {
    const container = document.getElementById("checkout-container");
    const stepEls = {
      shipping: document.getElementById("step-shipping"),
      payment: document.getElementById("step-payment"),
      confirm: document.getElementById("step-confirm"),
      receipt: document.getElementById("step-receipt")
    };
    if (!container) return;

    const SHIPPING_OPTIONS = [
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

    const PAYMENT_OPTIONS = [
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

    const checkoutState = {
      step: "shipping", // "shipping" | "payment" | "confirm" | "receipt"
      error: "",
      buyerName: "",
      buyerEmail: "",
      buyerPhone: "",
      shippingMethod: "domicilio",
      address: "",
      city: "",
      zip: "",
      paymentMethod: "tarjeta",
      cardHolder: "",
      cardNumber: "",
      cardExpiry: "",
      cardCvv: "",
      installments: "1"
    };

    function getSelectedShipping() {
      return SHIPPING_OPTIONS.find((o) => o.id === checkoutState.shippingMethod) || SHIPPING_OPTIONS[0];
    }

    function getSelectedPayment() {
      return PAYMENT_OPTIONS.find((o) => o.id === checkoutState.paymentMethod) || PAYMENT_OPTIONS[0];
    }

    function calculateTotals(subtotal) {
      const shipping = getSelectedShipping();
      const payment = getSelectedPayment();

      const shippingCost =
        shipping.freeAboveThreshold && subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : shipping.cost;
      const discount = Math.round(subtotal * payment.discountRate);
      const total = Math.max(0, subtotal - discount + shippingCost);
      const cuotas = payment.id === "tarjeta" ? Number(checkoutState.installments) || 1 : 1;

      return {
        subtotal,
        shipping,
        shippingCost,
        payment,
        discount,
        total,
        cuotas,
        installmentAmount: Math.round(total / cuotas)
      };
    }

    function updateStepsBar() {
      const order = ["shipping", "payment", "confirm", "receipt"];
      const activeIdx = order.indexOf(checkoutState.step);

      order.forEach((key, idx) => {
        const el = stepEls[key];
        if (!el) return;
        el.classList.remove("active", "done");
        el.removeAttribute("aria-current");
        if (idx < activeIdx) {
          el.classList.add("done");
        } else if (idx === activeIdx) {
          el.classList.add("active");
          el.setAttribute("aria-current", "step");
        }
      });
    }

    function captureCurrentStepInputs() {
      const readVal = (id) => {
        const el = document.getElementById(id);
        return el ? el.value.trim() : null;
      };

      const name = readVal("buyer-name");
      if (name !== null) checkoutState.buyerName = name;
      const email = readVal("buyer-email");
      if (email !== null) checkoutState.buyerEmail = email;
      const phone = readVal("buyer-phone");
      if (phone !== null) checkoutState.buyerPhone = phone;
      const addr = readVal("shipping-address");
      if (addr !== null) checkoutState.address = addr;
      const city = readVal("shipping-city");
      if (city !== null) checkoutState.city = city;
      const zip = readVal("shipping-zip");
      if (zip !== null) checkoutState.zip = zip;

      const cardHolder = readVal("card-holder");
      if (cardHolder !== null) checkoutState.cardHolder = cardHolder;
      const cardNumber = readVal("card-number");
      if (cardNumber !== null) checkoutState.cardNumber = cardNumber;
      const cardExpiry = readVal("card-expiry");
      if (cardExpiry !== null) checkoutState.cardExpiry = cardExpiry;
      const cardCvv = readVal("card-cvv");
      if (cardCvv !== null) checkoutState.cardCvv = cardCvv;
      const installments = readVal("card-installments");
      if (installments !== null) checkoutState.installments = installments;
    }

    function renderOrderSidebar(items, totals) {
      const miniItems = items
        .map(
          ({ product, cantidad }) => `
            <div class="summary-mini-item">
              <span>${cantidad}× ${escapeHTML(product.nombre)}</span>
              <strong class="tabular-nums">${formatPrice(product.precio * cantidad)}</strong>
            </div>
          `
        )
        .join("");

      return `
        <aside class="summary-card" aria-label="Resumen del pedido">
          <h2>Resumen del pedido</h2>
          <div class="summary-mini-list">${miniItems}</div>

          <div class="summary-row">
            <span>Subtotal</span>
            <strong class="tabular-nums">${formatPrice(totals.subtotal)}</strong>
          </div>

          ${
            totals.discount > 0
              ? `<div class="summary-row summary-discount">
                   <span>Descuento Transferencia (10%)</span>
                   <strong class="tabular-nums">−${formatPrice(totals.discount)}</strong>
                 </div>`
              : ""
          }

          <div class="summary-row">
            <span>${escapeHTML(totals.shipping.id === "retiro" ? "Retiro en local" : "Envío")}</span>
            <strong class="tabular-nums">${totals.shippingCost === 0 ? "Gratis" : formatPrice(totals.shippingCost)}</strong>
          </div>

          <div class="summary-total">
            <span>Total</span>
            <span class="tabular-nums">${formatPrice(totals.total)}</span>
          </div>

          ${
            totals.cuotas > 1
              ? `<p class="summary-installment">En ${totals.cuotas} cuotas sin interés de ${formatPrice(totals.installmentAmount)}</p>`
              : ""
          }

          <div class="summary-actions">
            <a href="carrito.html" class="btn btn-ghost btn-sm">← Modificar carrito</a>
          </div>
        </aside>
      `;
    }

    function renderShippingStep(totals) {
      const shippingCards = SHIPPING_OPTIONS.map((opt) => {
        const selected = checkoutState.shippingMethod === opt.id;
        const effectiveCost =
          opt.freeAboveThreshold && totals.subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : opt.cost;

        return `
          <label class="choice-card ${selected ? "is-selected" : ""}">
            <span class="choice-card-main">
              <input
                type="radio"
                name="shipping-method"
                value="${opt.id}"
                class="choice-radio js-shipping-radio"
                ${selected ? "checked" : ""}
              />
              <span>
                <span class="choice-title">${escapeHTML(opt.label)}</span>
                <span class="choice-desc">${escapeHTML(opt.desc)}</span>
              </span>
            </span>
            <span class="choice-meta tabular-nums ${effectiveCost === 0 ? "choice-meta-highlight" : ""}">
              ${effectiveCost === 0 ? "Gratis" : formatPrice(effectiveCost)}
            </span>
          </label>
        `;
      }).join("");

      const needsAddress = getSelectedShipping().needsAddress;

      return `
        <section class="checkout-box">
          <h2>Datos de contacto y medio de envío</h2>
          ${checkoutState.error ? `<div class="checkout-error" role="alert">${escapeHTML(checkoutState.error)}</div>` : ""}

          <form class="checkout-form" id="checkout-shipping-form" novalidate>
            <fieldset class="checkout-fieldset">
              <legend class="checkout-legend">Tus datos</legend>
              <div class="checkout-fields-grid">
                <div class="field-group">
                  <label class="field-label" for="buyer-name">Nombre y apellido *</label>
                  <input type="text" id="buyer-name" class="field-input" value="${escapeHTML(checkoutState.buyerName)}" placeholder="Ej. Sofía Martínez" required />
                </div>
                <div class="field-group">
                  <label class="field-label" for="buyer-email">Email *</label>
                  <input type="email" id="buyer-email" class="field-input" value="${escapeHTML(checkoutState.buyerEmail)}" placeholder="sofia@ejemplo.com" required />
                </div>
                <div class="field-group checkout-field-full">
                  <label class="field-label" for="buyer-phone">Teléfono de contacto (opcional)</label>
                  <input type="tel" id="buyer-phone" class="field-input" value="${escapeHTML(checkoutState.buyerPhone)}" placeholder="Ej. 11 4567-8900" />
                </div>
              </div>
            </fieldset>

            <fieldset class="checkout-fieldset">
              <legend class="checkout-legend">Elegí cómo recibir tu pedido</legend>
              <div class="choice-list">${shippingCards}</div>
            </fieldset>

            ${
              needsAddress
                ? `<div class="checkout-address-panel">
                     <span class="checkout-legend">Dirección de entrega</span>
                     <div class="checkout-fields-grid">
                       <div class="field-group checkout-field-full">
                         <label class="field-label" for="shipping-address">Calle, altura y piso/depto *</label>
                         <input type="text" id="shipping-address" class="field-input" value="${escapeHTML(checkoutState.address)}" placeholder="Ej. Av. Corrientes 1240, 4° B" required />
                       </div>
                       <div class="field-group">
                         <label class="field-label" for="shipping-city">Ciudad y provincia *</label>
                         <input type="text" id="shipping-city" class="field-input" value="${escapeHTML(checkoutState.city)}" placeholder="Ej. CABA, Buenos Aires" required />
                       </div>
                       <div class="field-group">
                         <label class="field-label" for="shipping-zip">Código postal *</label>
                         <input type="text" id="shipping-zip" class="field-input" value="${escapeHTML(checkoutState.zip)}" placeholder="Ej. C1043" required />
                       </div>
                     </div>
                   </div>`
                : `<div class="checkout-address-panel">
                     <p class="checkout-payment-note">
                       <strong>Punto de retiro La Vitrola:</strong> te avisamos por email en cuanto tu pedido esté embalado y listo para retirar presentando tu nombre y número de orden.
                     </p>
                   </div>`
            }

            <div class="checkout-step-actions">
              <a href="carrito.html" class="btn btn-outline btn-sm">← Volver al carrito</a>
              <button type="submit" class="btn btn-primary">Continuar al pago →</button>
            </div>
          </form>
        </section>
      `;
    }

    function renderPaymentStep(totals) {
      const paymentCards = PAYMENT_OPTIONS.map((opt) => {
        const selected = checkoutState.paymentMethod === opt.id;
        return `
          <label class="choice-card ${selected ? "is-selected" : ""}">
            <span class="choice-card-main">
              <input
                type="radio"
                name="payment-method"
                value="${opt.id}"
                class="choice-radio js-payment-radio"
                ${selected ? "checked" : ""}
              />
              <span>
                <span class="choice-title">${escapeHTML(opt.label)}</span>
                <span class="choice-desc">${escapeHTML(opt.desc)}</span>
              </span>
            </span>
            <span class="choice-meta ${opt.discountRate > 0 ? "choice-meta-highlight" : ""}">
              ${escapeHTML(opt.badge)}
            </span>
          </label>
        `;
      }).join("");

      let paymentDetailHTML = "";
      if (checkoutState.paymentMethod === "tarjeta") {
        const onePay = formatPrice(totals.total);
        const threePay = formatPrice(Math.round(totals.total / 3));
        paymentDetailHTML = `
          <div class="checkout-payment-panel">
            <span class="checkout-legend">Datos de la tarjeta</span>
            <div class="checkout-fields-grid">
              <div class="field-group checkout-field-full">
                <label class="field-label" for="card-holder">Titular de la tarjeta *</label>
                <input type="text" id="card-holder" class="field-input" value="${escapeHTML(checkoutState.cardHolder || checkoutState.buyerName)}" placeholder="Nombre como figura en la tarjeta" required />
              </div>
              <div class="field-group checkout-field-full">
                <label class="field-label" for="card-number">Número de tarjeta *</label>
                <input type="text" id="card-number" class="field-input" inputmode="numeric" maxlength="19" value="${escapeHTML(checkoutState.cardNumber)}" placeholder="4540 0000 0000 4242" required />
              </div>
              <div class="field-group">
                <label class="field-label" for="card-expiry">Vencimiento (MM/AA) *</label>
                <input type="text" id="card-expiry" class="field-input" maxlength="5" value="${escapeHTML(checkoutState.cardExpiry)}" placeholder="08/29" required />
              </div>
              <div class="field-group">
                <label class="field-label" for="card-cvv">Código de seguridad *</label>
                <input type="password" id="card-cvv" class="field-input" inputmode="numeric" maxlength="4" value="${escapeHTML(checkoutState.cardCvv)}" placeholder="123" required />
              </div>
              <div class="field-group checkout-field-full">
                <label class="field-label" for="card-installments">Cuotas</label>
                <select id="card-installments" class="field-select js-installments-select">
                  <option value="1" ${checkoutState.installments === "1" ? "selected" : ""}>1 pago sin interés de ${onePay}</option>
                  <option value="3" ${checkoutState.installments === "3" ? "selected" : ""}>3 cuotas sin interés de ${threePay}</option>
                </select>
              </div>
            </div>
          </div>
        `;
      } else {
        paymentDetailHTML = `
          <div class="checkout-payment-panel">
            <p class="checkout-payment-note">
              <strong>Alias bancario:</strong> <span class="mono">LA.VITROLA.VINILOS</span><br />
              Aplicamos un <strong>10% de descuento</strong> automáticamente sobre el subtotal de tus vinilos.
              Una vez confirmada la compra, tenés hasta <strong>10 minutos</strong> para realizar la transferencia y enviar el comprobante por correo a <span class="mono">pagos@lavitrola.com.ar</span> indicando tu número de orden para asegurar tu compra.
            </p>
          </div>
        `;
      }

      return `
        <section class="checkout-box">
          <h2>Elegí tu método de pago</h2>
          ${checkoutState.error ? `<div class="checkout-error" role="alert">${escapeHTML(checkoutState.error)}</div>` : ""}

          <form class="checkout-form" id="checkout-payment-form" novalidate>
            <fieldset class="checkout-fieldset">
              <legend class="checkout-legend">Opciones disponibles</legend>
              <div class="choice-list">${paymentCards}</div>
            </fieldset>

            ${paymentDetailHTML}

            <div class="checkout-step-actions">
              <button type="button" class="btn btn-outline btn-sm js-go-step" data-step="shipping">← Volver a envío</button>
              <button type="submit" class="btn btn-primary">Revisar y confirmar →</button>
            </div>
          </form>
        </section>
      `;
    }

    function getPaymentSummaryText(totals) {
      if (totals.payment.id === "tarjeta") {
        const digits = checkoutState.cardNumber.replace(/\D/g, "");
        const last4 = digits.slice(-4) || "••••";
        const cuotasText =
          totals.cuotas > 1
            ? `${totals.cuotas} cuotas sin interés de ${formatPrice(totals.installmentAmount)}`
            : "1 pago sin interés";
        return `Tarjeta terminada en ${last4} · ${cuotasText}`;
      }
      return "Transferencia bancaria (10% OFF · Plazo 10 min para enviar comprobante)";
    }

    function renderConfirmStep(items, totals) {
      const linesHTML = items
        .map(
          ({ product, cantidad }) => `
            <div class="checkout-line">
              <div class="checkout-line-left">
                <img src="${product.imagen_url}" alt="${escapeHTML(product.nombre)}" />
                <div>
                  <strong>${escapeHTML(product.nombre)}</strong>
                  <div class="mono checkout-line-meta">
                    ${escapeHTML(product.artista)} · ${cantidad} u. × ${formatPrice(product.precio)}
                  </div>
                </div>
              </div>
              <strong class="tabular-nums">${formatPrice(product.precio * cantidad)}</strong>
            </div>
          `
        )
        .join("");

      const shippingAddressText = totals.shipping.needsAddress
        ? `${escapeHTML(checkoutState.address)} · ${escapeHTML(checkoutState.city)} (CP ${escapeHTML(checkoutState.zip)})`
        : "Retiro en disquería La Vitrola";

      return `
        <section class="checkout-box">
          <h2>Revisá y confirmá tu compra</h2>

          <div class="review-grid">
            <div class="review-block">
              <div class="review-block-head">
                <h3>Entrega</h3>
                <button type="button" class="btn btn-ghost btn-sm js-go-step" data-step="shipping">Editar</button>
              </div>
              <p><strong>${escapeHTML(checkoutState.buyerName)}</strong> (${escapeHTML(checkoutState.buyerEmail)})</p>
              <p>${escapeHTML(totals.shipping.label)}</p>
              <p>${shippingAddressText}</p>
            </div>

            <div class="review-block">
              <div class="review-block-head">
                <h3>Método de pago</h3>
                <button type="button" class="btn btn-ghost btn-sm js-go-step" data-step="payment">Editar</button>
              </div>
              <p><strong>${escapeHTML(totals.payment.label)}</strong></p>
              <p>${escapeHTML(getPaymentSummaryText(totals))}</p>
            </div>
          </div>

          <div>${linesHTML}</div>

          <div class="checkout-step-actions">
            <button type="button" class="btn btn-outline btn-sm js-go-step" data-step="payment">← Volver a pago</button>
            <button type="button" class="btn btn-primary js-confirm-order">Confirmar compra</button>
          </div>
        </section>
      `;
    }

    function renderReceipt(order) {
      checkoutState.step = "receipt";
      updateStepsBar();

      const itemsRows = order.items
        .map(
          (item) => `
            <div class="checkout-line">
              <div>
                <strong>${escapeHTML(item.nombre)}</strong>
                <div class="mono checkout-line-meta">
                  ${escapeHTML(item.artista)} · ${item.cantidad} x ${formatPrice(item.precio_unitario)}
                </div>
              </div>
              <strong class="tabular-nums">${formatPrice(item.subtotal)}</strong>
            </div>
          `
        )
        .join("");

      container.innerHTML = `
        <div class="receipt-card">
          <div class="receipt-header">
            <div class="receipt-check" aria-hidden="true">✓</div>
            <h2>¡Compra confirmada en La Vitrola!</h2>
            <p class="receipt-subtitle">
              Gracias, <strong>${escapeHTML(order.cliente)}</strong>. Registramos tu pedido y actualizamos el stock de los vinilos.
            </p>
            <div class="receipt-meta">
              <span>ORDEN: <strong>#${order.codigo}</strong></span>
              <span>FECHA: <strong>${escapeHTML(order.fecha)}</strong></span>
            </div>
          </div>

          <div class="receipt-details-grid">
            <div>
              <span class="receipt-detail-label">Medio de envío</span>
              <strong>${escapeHTML(order.envio)}</strong>
              <div>${escapeHTML(order.direccion)}</div>
            </div>
            <div>
              <span class="receipt-detail-label">Método de pago</span>
              <strong>${escapeHTML(order.pago)}</strong>
              <div>${escapeHTML(order.email)}</div>
            </div>
          </div>

          ${
            order.metodo_pago_id === "transferencia"
              ? `<div class="receipt-transfer-note" role="note">
                   <strong>Importante para asegurar tu compra:</strong> tenés hasta <strong>10 minutos</strong> para transferir al alias <span class="mono">LA.VITROLA.VINILOS</span> y enviar el comprobante por correo a <span class="mono">pagos@lavitrola.com.ar</span> indicando la orden <strong>#${order.codigo}</strong>.
                 </div>`
              : ""
          }

          <div>${itemsRows}</div>

          ${
            order.descuento > 0
              ? `<div class="checkout-line">
                   <span>Descuento Transferencia (10%)</span>
                   <strong class="tabular-nums">−${formatPrice(order.descuento)}</strong>
                 </div>`
              : ""
          }

          <div class="checkout-line">
            <span>Costo de envío</span>
            <strong class="tabular-nums">${order.costo_envio === 0 ? "Gratis" : formatPrice(order.costo_envio)}</strong>
          </div>

          <div class="receipt-total-bar">
            <span>Total abonado</span>
            <span class="tabular-nums">${formatPrice(order.total)}</span>
          </div>

          <div class="receipt-actions">
            <a href="catalogo.html" class="btn btn-primary">Volver al catálogo</a>
            <a href="index.html" class="btn btn-outline">Ir al inicio</a>
          </div>
        </div>
      `;
    }

    function renderCheckout() {
      updateStepsBar();
      const { items, totalAmount: subtotal } = getEnrichedCart();

      if (items.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-vinyl" aria-hidden="true"></div>
            <h3>No hay vinilos pendientes de confirmación</h3>
            <p>Agregá discos a tu carrito antes de pasar por el resumen de compra.</p>
            <a href="catalogo.html" class="btn btn-primary">Ir al catálogo</a>
          </div>
        `;
        return;
      }

      const totals = calculateTotals(subtotal);
      let mainStepHTML = "";

      if (checkoutState.step === "shipping") {
        mainStepHTML = renderShippingStep(totals);
      } else if (checkoutState.step === "payment") {
        mainStepHTML = renderPaymentStep(totals);
      } else {
        mainStepHTML = renderConfirmStep(items, totals);
      }

      container.innerHTML = `
        <div class="checkout-layout">
          ${mainStepHTML}
          ${renderOrderSidebar(items, totals)}
        </div>
      `;
    }

    function finalizeOrder() {
      const products = getProducts().map((p) => ({ ...p }));
      const { items: currentItems, totalAmount: subtotal } = getEnrichedCart();
      if (currentItems.length === 0) {
        renderCheckout();
        return;
      }

      for (const entry of currentItems) {
        const p = products.find((item) => item.id === entry.product.id);
        if (!p || p.stock < entry.cantidad) {
          showToast(`Stock insuficiente para ${entry.product.nombre}. Revisá tu carrito.`, "warn");
          return;
        }
      }

      currentItems.forEach((entry) => {
        const p = products.find((item) => item.id === entry.product.id);
        p.stock -= entry.cantidad;
      });

      saveProducts(products);

      const totals = calculateTotals(subtotal);
      const orders = getOrders();
      const nextNum = String(orders.length + 1).padStart(4, "0");

      const order = {
        codigo: `LV-${nextNum}`,
        fecha: DATE_FORMATTER.format(new Date()),
        cliente: checkoutState.buyerName || "Cliente La Vitrola",
        email: checkoutState.buyerEmail,
        envio: totals.shipping.label,
        direccion: totals.shipping.needsAddress
          ? `${checkoutState.address}, ${checkoutState.city} (CP ${checkoutState.zip})`
          : "Retiro en disquería La Vitrola",
        pago: getPaymentSummaryText(totals),
        metodo_pago_id: totals.payment.id,
        subtotal: totals.subtotal,
        descuento: totals.discount,
        costo_envio: totals.shippingCost,
        total: totals.total,
        items: currentItems.map(({ product, cantidad }) => ({
          producto_id: product.id,
          nombre: product.nombre,
          artista: product.artista,
          cantidad,
          precio_unitario: product.precio,
          subtotal: product.precio * cantidad
        }))
      };

      saveOrder(order);
      clearCart();
      showToast(`Compra #${order.codigo} confirmada.`);
      renderReceipt(order);
    }

    container.addEventListener("change", (e) => {
      if (e.target.classList.contains("js-shipping-radio")) {
        captureCurrentStepInputs();
        checkoutState.shippingMethod = e.target.value;
        checkoutState.error = "";
        renderCheckout();
      } else if (e.target.classList.contains("js-payment-radio")) {
        captureCurrentStepInputs();
        checkoutState.paymentMethod = e.target.value;
        checkoutState.error = "";
        renderCheckout();
      } else if (e.target.classList.contains("js-installments-select")) {
        captureCurrentStepInputs();
        checkoutState.installments = e.target.value;
        renderCheckout();
      }
    });

    container.addEventListener("click", (e) => {
      const goStepBtn = e.target.closest(".js-go-step");
      if (goStepBtn) {
        captureCurrentStepInputs();
        checkoutState.error = "";
        checkoutState.step = goStepBtn.dataset.step;
        renderCheckout();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (e.target.closest(".js-confirm-order")) {
        finalizeOrder();
      }
    });

    container.addEventListener("submit", (e) => {
      e.preventDefault();
      captureCurrentStepInputs();

      if (e.target.id === "checkout-shipping-form") {
        if (!checkoutState.buyerName) {
          checkoutState.error = "Ingresá tu nombre y apellido para continuar.";
          renderCheckout();
          return;
        }
        if (!checkoutState.buyerEmail || !checkoutState.buyerEmail.includes("@")) {
          checkoutState.error = "Ingresá un email válido para enviarte el comprobante.";
          renderCheckout();
          return;
        }
        if (getSelectedShipping().needsAddress) {
          if (!checkoutState.address || !checkoutState.city || !checkoutState.zip) {
            checkoutState.error = "Completá calle, ciudad y código postal para el envío a domicilio.";
            renderCheckout();
            return;
          }
        }
        checkoutState.error = "";
        checkoutState.step = "payment";
        renderCheckout();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (e.target.id === "checkout-payment-form") {
        if (checkoutState.paymentMethod === "tarjeta") {
          const digits = checkoutState.cardNumber.replace(/\D/g, "");
          if (!checkoutState.cardHolder || digits.length < 12 || !checkoutState.cardExpiry || checkoutState.cardCvv.length < 3) {
            checkoutState.error = "Completá los datos de la tarjeta (titular, número, vencimiento y código de seguridad).";
            renderCheckout();
            return;
          }
        }
        checkoutState.error = "";
        checkoutState.step = "confirm";
        renderCheckout();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    renderCheckout();
  }

  /* ------------------------------------------------------------------------
     10. Inicialización según página activa
     ------------------------------------------------------------------------ */
  const PAGE_INITIALIZERS = {
    home: initHomePage,
    catalogo: initCatalogPage,
    producto: initProductDetailPage,
    carrito: initCartPage,
    checkout: initCheckoutPage
  };

  document.addEventListener("DOMContentLoaded", () => {
    initSharedChrome();
    const initPage = PAGE_INITIALIZERS[document.body.dataset.page];
    if (initPage) initPage();
  });
})();
