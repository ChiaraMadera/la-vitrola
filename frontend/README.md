# Frontend de La Vitrola

Interfaz web SPA de la tienda virtual de vinilos **La Vitrola**, construida con React 19, Vite 6, React Router 7 y Bootstrap 5.3.

> La planificación general del proyecto, identidad visual, distribución de tareas y modelo de datos están documentados en [`docs/planificacion.md`](../docs/planificacion.md).

## Requisitos

- **Node.js 20 o 22 LTS** (compatible con el entorno del backend)
- npm

## Estructura

```text
frontend/
├── index.html                  # Punto de entrada SPA (favicon + Google Fonts)
├── package.json                # React 19, React Router 7, Bootstrap 5.3, Vite 6
├── vite.config.js              # Dev server (:5173) + proxy /api → http://localhost:3001
├── .env.example                # Variables VITE_API_URL y VITE_DATA_MODE
├── public/
│   ├── robots.txt              # Reglas de rastreo (bloquea /carrito, /checkout, /pedidos)
│   └── imagenes/               # Logo, ilustraciones de fortalezas y 17 portadas
└── src/
    ├── main.jsx                # Bootstrap CSS + hojas modulares (base, components, pages)
    ├── App.jsx                 # Rutas SPA con React.lazy + Suspense + Providers
    ├── components/             # Layout (skip-link), Navbar, Footer, VinylCard, AudioPreviewCard,
    │                           # StockIndicator, ConditionBadge, EmptyState, ToastContainer
    ├── context/                # StoreContext (catálogo, carrito, pedidos) y ToastContext
    ├── data/                   # initialProducts.js (17 vinilos, metadata editorial y respaldo local)
    ├── hooks/                  # useDebounce.js, usePageMeta.js (SEO + JSON-LD + canonical)
    ├── pages/                  # HomePage, CatalogPage, ProductDetailPage, CartPage,
    │                           # CheckoutPage, OrdersPage, NotFoundPage
    ├── services/               # api.js (cliente REST /api + adaptador snake_case)
    ├── styles/                 # base.css, components.css, pages.css, audio-preview.css, receipt-print.css
    └── utils/                  # formatters.js (ARS, fechas, envíos, pagos, totales)
```

## Instalación y configuración

Desde esta carpeta, instala las dependencias:

```bash
npm install
```

Opcionalmente crea un archivo `.env` a partir de `.env.example`:

```env
VITE_API_URL=/api
VITE_DATA_MODE=auto
```

Modos disponibles para `VITE_DATA_MODE`:
- `auto` *(por defecto)*: consulta el backend REST (`/api`) y solo usa el respaldo local si el servidor no está encendido.
- `api`: exige respuesta del backend sin fallback silencioso; si falla, muestra estado de error con opción de reintento.
- `local`: opera únicamente con `localStorage` sin llamar al backend.

## Ejecución y build

Servidor de desarrollo (en `http://localhost:5173`, con proxy automático `/api` → `http://localhost:3001`):

```bash
npm run dev
```

Build de producción (genera `frontend/dist/`):

```bash
npm run build
```

Vista previa del build:

```bash
npm run preview
```

*(En Windows PowerShell, si la política de ejecución bloquea `npm.ps1`, ejecutar `npm.cmd install` y `npm.cmd run dev`.)*

## Rutas de la aplicación

| Ruta | Página | Descripción |
| --- | --- | --- |
| `/` | `HomePage` | Hero con arco de portadas, carrusel de destacados y sección *Sobre La Vitrola*. |
| `/catalogo` | `CatalogPage` | Grilla responsive con búsqueda (`debounce`), filtros por condición y género, y ordenamiento. |
| `/producto/:id` | `ProductDetailPage` | Ficha técnica, lista de canciones, stock actualizado desde `GET /api/products/:id` y control de compra. |
| `/carrito` | `CartPage` | Gestión de cantidades respetando stock, subtotales, eliminación y resumen. |
| `/checkout` | `CheckoutPage` | Flujo por pasos (`Envío → Pago → Confirmar → Comprobante`) con cupones, ticket imprimible en PDF y `POST /api/orders`. |
| `/pedidos` | `OrdersPage` | Consulta de órdenes por código `#VIT-XXXXXX` o historial por email (`GET /api/orders`). |
| `*` | `NotFoundPage` | Página 404 real (`noindex`) con accesos rápidos al catálogo e inicio. |

## Integración con la API

La capa centralizada vive en `src/services/api.js` y el estado global en `src/context/StoreContext.jsx`:

- `GET /api/products` — carga inicial, catálogo paginado/filtrado en SQL (`fetchCatalogPage`) y refresco de stock (`fetchProducts`).
- `GET /api/products/:id` — carga del detalle actualizado al entrar o recargar un producto (`fetchProductById`).
- `POST /api/coupons/validate` — validación de cupones promocionales en el checkout (`validateCoupon`).
- `POST /api/orders` — confirma la compra, muestra el código real (`#VIT-XXXXXX`) y total del servidor, limpia el carrito y refresca el stock (también ante errores `400` de stock insuficiente).
- `GET /api/orders/:code` y `GET /api/orders?email=` — consulta de comprobantes e historial en `/pedidos` (`lookupOrders`).
