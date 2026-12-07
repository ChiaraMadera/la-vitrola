# 🎵 La Vitrola — Tienda Virtual de Vinilos

> Trabajo Final Integrador — Aplicación web full stack que simula el funcionamiento de una tienda virtual especializada en **vinilos vintage y nuevos**, con precios de referencia del mercado argentino (ARS).

---

## 1. Datos del equipo

* **Nombre del proyecto / tienda:** La Vitrola
* **Rubro:** Tienda virtual de discos de vinilo (ediciones vintage y lanzamientos nuevos)

| Integrante (Nombre y Apellido) | Rol principal |
| :--- | :--- |
| **Liberata del Carmen Aramayo** | Frontend completo (Diseño UI, HTML/CSS/JS + Bootstrap y migración a React + Vite) |
| `[Nombre y Apellido 2]` | `[Ej. Backend y API REST]` |
| `[Nombre y Apellido 3]` | `[Ej. Base de Datos e Integración]` |

---

## 2. Descripción y alcance

### Descripción general
**La Vitrola** es una tienda virtual de estética editorial y cálida inspirada en la cultura analógica del vinilo. Permite explorar un catálogo de **15 discos reales** (6 ediciones *Vintage* y 9 lanzamientos *Nuevos*), consultar su ficha técnica y lista de canciones por lado, filtrar por género, artista o condición, gestionar un carrito de compras con control estricto de stock y completar un proceso de compra por pasos (envío, pago, confirmación y comprobante) con actualización automática de stock.

### Objetivo de la aplicación
Desarrollar una aplicación web integral que conecte frontend, backend y base de datos relacional para simular el flujo completo de una compra en línea, aplicando buenas prácticas de diseño de interfaz, arquitectura modular, API REST y persistencia de datos.

### Funcionalidades obligatorias
* **Catálogo de productos:**
  * Visualización organizada de los 15 vinilos con portadas reales.
  * Consulta de nombre, artista, descripción, condición (*Vintage* / *Nuevo*), género, año, sello, formato, precio en ARS y stock disponible.
* **Detalle de producto (página separada):**
  * Escenario editorial abierto con portada ampliada y vinilo saliendo del empaque.
  * Ficha técnica completa (`<dl>`), **lista oficial de canciones por lado** (`Lado A`, `Lado B`, etc.), selector de cantidad respetando el stock disponible y acción para añadir al carrito.
* **Carrito de compras (página separada):**
  * Agregar productos, incrementar/disminuir unidades y eliminar ítems (o vaciar el carrito).
  * Cálculo automático de subtotal por producto, cantidad total de discos y total general.
  * Validación estricta para impedir agregar cantidades superiores al stock disponible (con aviso visual al alcanzar el tope).
* **Confirmación de compra (página separada):**
  * Flujo guiado en pasos (`Carrito → Envío → Pago → Confirmar → Comprobante`) con resumen lateral actualizado en vivo.
  * Registro del pedido y actualización automática del stock de los vinilos comprados.

### Funcionalidades adicionales implementadas
* Búsqueda de vinilos por artista, álbum, sello o género desde el navbar y desde el catálogo (con `debounce`).
* Filtros por condición (**Vintage** / **Nuevo**), **género musical** y ordenamiento por precio o año.
* Portadas reales de los 15 vinilos + 3 portadas ilustradas propias para las fortalezas de la tienda.
* Lista de canciones completa por lado (1LP, 2xLP y single 7") en cada disco.
* Diseño *responsive* con Bootstrap 5.3 + mejoras de accesibilidad (`aria-current`, `aria-pressed`, `prefers-reduced-motion`).
* Elección de medio de envío (domicilio con envío gratis desde \$150.000, Express 24 h o retiro en disquería) y método de pago (tarjeta en 1 o 3 cuotas sin interés, o transferencia bancaria con 10% OFF y aviso de plazo de 10 minutos para enviar el comprobante).
* Comprobante visual de compra estilo ticket de disquería con número de orden (`#LV-000X`).

---

## 3. Identidad visual y diseño (Frontend)

### Paleta de colores

| Nombre | HEX | RGB | Rol semántico en la interfaz |
| :--- | :--- | :--- | :--- |
| **Pearl Beige** | `#F3E6BD` | `243, 230, 189` | Fondos destacados (Hero, batea, detalle) y texto inverso sobre oscuro |
| **Pearl Cream / Paper** | `#FAF3DF` / `#FDF9EE` | `250, 243, 223` | Fondo general de página y superficies de tarjetas |
| **Golden Apricot** | `#D8973C` | `216, 151, 60` | Acciones de acento (`.btn-accent`), badges *Vintage*, botón carrito |
| **Cotton Candy** | `#FD9BB7` | `253, 155, 183` | Badges *Nuevo*, descuentos y acentos modernos |
| **Brown Red** | `#AD2831` | `173, 40, 49` | Botones principales (`.btn-primary`), precios destacados, pill activo |
| **Black Cherry** | `#640D14` | `100, 13, 20` | Tipografía principal, navbar superior traslúcido, disco del Hero, batea, resumen y footer |

### Tipografía (Editorial + Cultura Musical)
* **Títulos / Marca (`--font-display`):** `Syne` (700/800) — geométrica, ancha y expresiva, con fuerte identidad de cultura musical.
* **Acento editorial (`--font-editorial`):** `Fraunces` (600/700 e *italic*) — serif contemporánea para el título protagonista del álbum en el detalle y el subtítulo del Hero.
* **Cuerpo / UI (`--font-body`):** `Outfit` (400–700) — moderna y de alta legibilidad.
* **Datos técnicos / Etiquetas (`--font-mono`):** `Space Mono` (400/700) — numeración de pistas, años, sellos y badges.

### Componentes clave de interfaz implementados
* **Navbar traslúcido en dos niveles (`glassmorphism`):** nivel superior en `Black Cherry` traslúcido con buscador en píldora, logo oficial (`imágenes/Logo.png`) centrado y botón **Carrito** en `Golden Apricot` con contador en vivo; nivel inferior en `Pearl Beige` traslúcido con `Inicio`, `Catálogo` y `La Tienda` (activo en píldora `Brown Red`). Colapsable en móvil con Bootstrap 5.3.
* **Favicon:** logo oficial vinculado en el `<head>` de las 5 páginas.
* **Hero Section (`index.html`):** ajustado a pantalla completa (`100dvh`), pastilla *"Nueva selección semanal"*, arco interactivo de 5 portadas reales con título integrado al pasar el cursor y disco de vinilo gigante 100% concéntrico con CTA *"Explorar destacados ↓"*.
* **Sección "Catálogo destacado" (`index.html`):** ajustada a pantalla completa, carrusel horizontal de 5 productos con flechas laterales, indicadores numerados (`1`–`4`) y tarjeta de cierre *"Ver catálogo completo →"* al final del recorrido.
* **Tarjeta de vinilo (`.vinyl-card`):** portada cuadrada con el **disco de vinilo asomando por el borde derecho** (diferenciado por clase de edición `edition-*` y animado en hover), etiqueta *Vintage* / *Nuevo*, género, año, stock, precio y botones *Ver detalle* y *Añadir*.
* **Sección "Sobre La Vitrola — Clásicos de ayer y sonidos de hoy" (`#la-tienda`):** diseñada como una **batea física de disquería** en 3 compartimentos con portadas editoriales propias en `imágenes/fortalezas/` (*Envíos Seguros*, *Calidad Garantizada* y *Stock en Tiempo Real*).

---

## 4. Estructura de páginas y archivos del proyecto

### Páginas del Frontend (SPA con React Router + prototipo HTML preservado)

| Ruta React (SPA) | Página HTML (Etapa 1) | Propósito principal |
| :--- | :--- | :--- |
| `/` (`HomePage.jsx`) | `index.html` | **Inicio:** Hero con arco de 5 portadas y disco gigante, carrusel **"Catálogo destacado"** (5 vinilos + cierre al catálogo + indicadores `1`–`4`) y batea de fortalezas **Sobre La Vitrola**. |
| `/catalogo` (`CatalogPage.jsx`) | `catalogo.html` | **Catálogo:** grilla responsive de los 15 vinilos con barra de filtros por **condición (Todos / Vintage / Nuevos)**, **artista o álbum**, **género musical** y **ordenamiento** (destacados, precio, año), sincronizado con query params (`?condicion=` y `?q=`). |
| `/producto/:id` (`ProductDetailPage.jsx`) | `producto.html` | **Detalle de producto:** escenario editorial con portada y vinilo saliendo, barra de compra en `Black Cherry`, dossier inferior con **Ficha técnica** (`<dl>`) + **Lista de canciones por lado** y sección *"También te puede interesar"*. |
| `/carrito` (`CartPage.jsx`) | `carrito.html` | **Carrito de compras:** listado de discos seleccionados con miniatura y vinilo, controles `- / +` con tope de stock, subtotales, eliminación y tarjeta de resumen en `Black Cherry`. |
| `/checkout` (`CheckoutPage.jsx`) | `checkout.html` | **Resumen y confirmación:** flujo guiado en pasos (`Carrito → Envío → Pago → Confirmar → Comprobante`) con elección de medio de envío, método de pago (tarjeta en cuotas o transferencia bancaria con 10% OFF y plazo de 10 minutos), resumen en vivo y comprobante con registro en API / actualización de stock. |

### Estructura de carpetas del proyecto

```text
Proyecto final/
├── frontend/                     # Etapa 2 — Aplicación SPA en React + Vite
│   ├── index.html                # Punto de entrada SPA (favicon + Google Fonts)
│   ├── package.json              # React 19, React Router 7, Bootstrap 5.3, Vite 6
│   ├── vite.config.js            # Dev server (:5173) + proxy /api → http://localhost:3001
│   ├── .env.example              # Variables VITE_API_URL y VITE_DATA_MODE
│   ├── public/
│   │   └── imagenes/             # Logo, fortalezas SVG y 15 portadas (sin tilde)
│   └── src/
│       ├── main.jsx              # Importa Bootstrap CSS → base → components → pages
│       ├── App.jsx               # Definición de rutas con React Router + Providers
│       ├── components/           # Layout, Navbar, Footer, VinylCard, StockIndicator,
│       │                         # ConditionBadge, EmptyState, ToastContainer
│       ├── context/              # StoreContext (productos, carrito, pedidos) y ToastContext
│       ├── data/                 # initialProducts.js (15 vinilos reales + tracklists)
│       ├── hooks/                # useDebounce.js
│       ├── pages/                # HomePage, CatalogPage, ProductDetailPage, CartPage, CheckoutPage
│       ├── services/             # api.js (cliente REST /api + adaptador snake_case + respaldo local)
│       ├── styles/               # base.css, components.css, pages.css (sin !important)
│       └── utils/                # formatters.js (ARS, fechas, envíos, pagos, totales)
│
├── index.html                    # Etapa 1 — Prototipo HTML/CSS/JS preservado en raíz
├── catalogo.html
├── producto.html
├── carrito.html
├── checkout.html
├── styles.css
├── data.js
├── script.js
├── css/                          # base.css, components.css, pages.css
├── Imágenes/                     # Assets del prototipo HTML original
└── README.md
```

### Cómo ejecutar la aplicación React (`frontend/`)

Requisitos: **Node.js 18+** y **npm**.

```bash
cd frontend
npm install
npm run dev
```

*(En Windows PowerShell, si la política de ejecución bloquea `npm.ps1`, ejecutar `npm.cmd install` y `npm.cmd run dev`.)*

* **URL local del frontend:** `http://localhost:5173`
* **Build de producción:** `npm run build` (genera `frontend/dist/`)
* **Conexión con el backend:** `vite.config.js` redirige automáticamente `/api` hacia `http://localhost:3001`. En modo `VITE_DATA_MODE=auto` (por defecto), consulta al backend Express y, si el servidor no está encendido en local, activa automáticamente el respaldo de los 15 vinilos locales para que la tienda siga funcionando sin interrupciones.

---

## 5. Arquitectura técnica, tecnologías y buenas prácticas

### Stack tecnológico
* **Frontend — Etapa 1 (Completada):** HTML5 semántico, CSS3 modular, Bootstrap 5.3.3 (diseño responsive y navegación colapsable) y JavaScript (ES6+) puro.
* **Frontend — Etapa 2 (Completada):** React 19 + Vite 6 + React Router 7 + Context API (`StoreContext`, `ToastContext`) + Bootstrap 5.3.3 CSS (menú móvil controlado por estado React) + capa de servicios REST (`src/services/api.js`).
* **Backend (Implementado por el equipo):** Node.js + Express + SQLite (`better-sqlite3`) escuchando por defecto en `http://localhost:3001/api`.
* **Herramientas:** Visual Studio Code, Git/GitHub y Postman / Thunder Client.

### Buenas prácticas aplicadas en el código
* **Separación estricta de estructura y estilos:** cero etiquetas `<style>` en HTML y cero atributos `style="..."` en línea tanto en HTML, JS como en JSX.
* **CSS modular y mantenible:** división ordenada en `base.css` → `components.css` → `pages.css`, sin ningún `!important`.
* **Variables en `:root`:** colores por rol semántico, tipografías, radios de bordes, escala de espaciados repetidos (`--space-2xs` a `--space-2xl`) y transiciones centralizadas.
* **Clases nombradas por rol:** separación de clase base y modificadores funcionales (`.btn` + `.btn-primary` / `.btn-accent`, `.crate-pill-primary`, `.edition-*`) en lugar de nombres de color.
* **Arquitectura React limpia:** componentes reutilizables desacoplados, estado global vía `Context API` (`useMemo`/`useCallback`), estado derivado para filtros y totales del checkout, custom hook `useDebounce`, assets públicos sin tilde (`/imagenes/...`) para compatibilidad con rutas anidadas y capa `src/services/api.js` con adaptador `snake_case` preparado para el backend real.

### Contrato de API REST (Backend Node.js + Express en `:3001`)
* `GET /api/health` — Comprueba el estado del servidor *(Público)*.
* `GET /api/products` — Lista todos los productos disponibles *(Público)*.
* `GET /api/products/title?title=...`, `/artist?artist=...`, `/genre?genre=...` — Búsquedas y filtros por título, artista y género *(Público)*.
* `GET /api/products/:id` — Obtiene el detalle de un producto por ID *(Público)*.
* `POST / PUT / DELETE /api/products` — Operaciones administrativas de catálogo con header `x-admin-key` *(Administrador)*.
* `POST /api/orders` — Valida stock, registra la compra (`customer`, `email`, `shipping_method`, `address`, `payment_method`, `discount`, `shipping_cost`, `items`) y descuenta el stock dentro de una transacción SQLite *(Público)*.

### Modelo de datos (SQLite en Backend)
* **`products`:** `id`, `title`, `artist`, `description`, `condition` (`vintage` | `nuevo`), `genre_music`, `year`, `featured`, `price`, `stock`, `image_url`. *(El adaptador del frontend complementa opcionalmente metadata editorial como sello, formato, clase de prensado y lista de canciones).*
* **`orders`:** `id`, `customer`, `email`, `shipping_method`, `address`, `payment_method`, `discount`, `shipping_cost`, `total`, fecha de creación.
* **`order_items`:** `id`, `order_id` (FK → `orders.id`), `product_id` (FK → `products.id`), `quantity`, `price`.

---

## 6. Organización y distribución de tareas

### Etapas de desarrollo
1. **Fase 1 — Planificación y Diseño UI:** definición de identidad visual, estructura de pantallas y documentación inicial. *(Completada)*
2. **Fase 2 — Prototipo Frontend (HTML/CSS/JS + Bootstrap):** maquetación responsive de las 5 páginas, catálogo real de 15 vinilos, detalle editorial con tracklist, carrito con control de stock y checkout completo por pasos. *(Completada)*
3. **Fase 3 — Migración a React (`frontend/`):** SPA con Vite + React Router + Context API, componentes reutilizables, proxy `/api` y capa de servicios alineada al contrato del backend. *(Completada)*
4. **Fase 4 — Backend y Base de Datos:** API REST con Node.js, Express y SQLite (`better-sqlite3`), tablas `products`, `orders` y `order_items` y script seed. *(Completada en repositorio backend)*
5. **Fase 5 — Integración y Pruebas E2E:** levantar `frontend/` y `backend/` en conjunto, poblar los 15 vinilos en SQLite, validar compras reales y descuento de stock end-to-end. *(En progreso)*

### Matriz de responsabilidades

| Área / Tarea | Responsable(s) | Estado |
| :--- | :--- | :--- |
| Diseño visual, paleta y maquetación responsive (HTML/CSS/Bootstrap) | Liberata del Carmen Aramayo | Completado (Etapa 1) |
| Lógica de catálogo, filtros, detalle, carrito y checkout (JS) | Liberata del Carmen Aramayo | Completado (Etapa 1) |
| Migración del frontend a React + Vite + capa API (`frontend/`) | Liberata del Carmen Aramayo | Completado (Etapa 2) |
| Servidor Node.js, Express y validaciones API | `[Completar]` | Completado (Backend) |
| Modelo relacional y scripts SQLite | `[Completar]` | Completado (Backend) |
| Integración Front + Back, pruebas E2E y documentación | Equipo completo | En progreso |

---

## 7. Historial de cambios en la planificación

| Fecha | Cambio realizado | Motivo |
| :--- | :--- | :--- |
| `2026-12-02` | Creación del documento inicial de **La Vitrola**, paleta de colores y arquitectura de 5 páginas separadas. | Inicio de la planificación del Trabajo Final Integrador. |
| `2026-12-02` | Diseño de Hero con arco de portadas y disco gigante, tarjetas con vinilo asomando del envoltorio, carrusel de 5 destacados y ajuste responsive con Bootstrap 5.3. | Consolidación visual del prototipo en HTML/CSS/JS puro. |
| `2026-12-02` | Incorporación del logo oficial (`Logo.png`), navbar traslúcido en dos niveles, sección *Sobre La Vitrola* estilo batea de disquería con portadas de fortalezas propias y unificación de footer. | Refinamiento de identidad visual y limpieza de interfaz. |
| `2026-12-03` | Modularización del CSS en `css/base.css`, `css/components.css` y `css/pages.css`, renombrado de clases por rol y eliminación total de estilos en línea y `!important`. | Aplicación estricta de buenas prácticas de frontend. |
| `2026-12-03` | Carga completa de los 15 vinilos reales de `imágenes/PRODUCTOS/` con precios promedio actuales de Argentina (ARS), tracklists oficiales por lado y rediseño editorial de `producto.html` con tipografía `Syne` + `Fraunces` + `Outfit`. | Enriquecimiento del catálogo y personalidad visual del detalle. |
| `2026-12-03` | Optimización de `script.js` (caché en memoria, delegación de eventos, `debounce`, `scroll` pasivo), favicon en todas las páginas y checkout guiado por pasos (Envío, Pago con Tarjeta o Transferencia 10% OFF / plazo 10 min, Confirmación y Comprobante). | Cierre de la Etapa 1 (Prototipo Frontend completo). |
| `2026-12-03` | Ajuste de paginación del carrusel destacado (`1`–`4`) y refinamiento responsive del Hero en móviles verticales (iPhone 16 / tablet). | Pulido de UX y legibilidad en pantallas chicas. |
| `2026-12-07` | Migración completa a **React 19 + Vite 6 + React Router 7** en `frontend/` con `StoreContext`, `ToastContext`, componentes reutilizables, assets en `public/imagenes/`, proxy `/api` → `:3001` y adaptador `src/services/api.js` compatible con el backend Express + SQLite. | Cierre de la Etapa 2 (Frontend React listo para integración Full-Stack). |
