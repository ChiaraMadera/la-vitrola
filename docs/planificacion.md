# Planificación del Proyecto — La Vitrola (Tienda Virtual de Vinilos)

> Trabajo Final Integrador — Aplicación web full stack que simula el funcionamiento de una tienda virtual especializada en **vinilos vintage y nuevos**, con precios de referencia del mercado argentino (ARS).

---

## A. Datos del equipo

- **Nombre de la tienda:** La Vitrola
- **Rubro:** Tienda virtual de discos de vinilo (ediciones vintage y lanzamientos nuevos)
- **Integrantes:**
  1. **Katerin Sepúlveda Ibacache** — Backend y Base de Datos (Node.js, Express, SQLite)
  2. **Liberata del Carmen Aramayo** — Frontend: Estructura, Home, Catálogo y Diseño UI (React, CSS, Bootstrap)
  3. **Chiara Madera** — Frontend: Carrito, Checkout, Integración API REST y Documentación
- **Contacto del grupo:** (Completar si corresponde)

---

## B. Descripción y alcance

### Descripción general
**La Vitrola** es una tienda virtual de estética editorial y cálida inspirada en la cultura analógica del vinilo. Permite explorar un catálogo de discos con portadas y stock en tiempo real, consultar su ficha técnica y lista de canciones, filtrar por género, artista o condición, gestionar un carrito de compras con control estricto de stock y completar un proceso de compra por pasos (envío, pago, confirmación y comprobante) con registro transaccional en SQLite.

### Objetivo
Integrar frontend, backend y base de datos relacional en una aplicación web funcional desarrollada de forma colaborativa, aplicando buenas prácticas de arquitectura modular, diseño responsive, API REST y persistencia transaccional.

### Funcionalidades implementadas
- **Catálogo de productos:** listado con título, artista, descripción, condición (*vintage* / *nuevo*), género musical, año, precio en ARS, stock e imagen.
- **Búsqueda y filtros:** búsqueda con `debounce` por título, artista o género, filtros por condición y género, y ordenamiento por destacados, precio o año.
- **Detalle de producto:** ficha técnica completa, lista de canciones por lado (cuando está disponible), stock actualizado desde `GET /api/products/:id` y bloqueo de compra cuando no hay stock o se alcanzó el tope en el carrito.
- **Carrito de compras:** alta de productos, incremento/disminución de unidades respetando el stock disponible, eliminación individual, vaciado total, subtotales y total en tiempo real.
- **Confirmación de compra (Checkout):** flujo guiado en pasos (`Carrito → Envío → Pago → Confirmar → Comprobante`) con validaciones de contacto, envío y tarjeta (16 dígitos, vencimiento vigente y CVV), registro en `POST /api/orders`, descuento de stock en transacción SQLite y refresco automático de inventario.
- **Administración de catálogo (API):** operaciones `POST`, `PUT` y `DELETE` sobre `/api/products` protegidas mediante header `x-admin-key`.

### Pendientes / opcionales
- Favoritos / Wishlist y reseñas de discos (descartados del alcance de entrega actual).

---

## C. Identidad visual y diseño (Frontend)

### Paleta de colores

| Nombre | HEX | RGB | Rol semántico en la interfaz |
| --- | --- | --- | --- |
| **Pearl Beige** | `#F3E6BD` | `243, 230, 189` | Fondos destacados (Hero, batea, detalle) y texto inverso sobre oscuro |
| **Pearl Cream / Paper** | `#FAF3DF` / `#FDF9EE` | `250, 243, 223` | Fondo general de página y superficies de tarjetas |
| **Golden Apricot** | `#D8973C` | `216, 151, 60` | Acciones de acento (`.btn-accent`), badges *Vintage*, botón carrito |
| **Cotton Candy** | `#FD9BB7` | `253, 155, 183` | Badges *Nuevo*, descuentos y acentos modernos |
| **Brown Red** | `#AD2831` | `173, 40, 49` | Botones principales (`.btn-primary`), precios destacados, pill activo |
| **Black Cherry** | `#640D14` | `100, 13, 20` | Tipografía principal, navbar superior traslúcido, disco del Hero, batea, resumen y footer |

### Tipografía
- **Títulos / Marca (`--font-display`):** `Syne` (700/800)
- **Acento editorial (`--font-editorial`):** `Fraunces` (600/700 e *italic*)
- **Cuerpo / UI (`--font-body`):** `Outfit` (400–700)
- **Datos técnicos / Etiquetas (`--font-mono`):** `Space Mono` (400/700)

### Componentes clave de interfaz
- **Navbar traslúcido en dos niveles:** buscador en píldora, logo oficial centrado y botón **Carrito** con contador en vivo; navegación principal (`Inicio`, `Catálogo`, `La Tienda`) colapsable en móvil con Bootstrap 5.3.
- **Hero y Catálogo destacado:** arco interactivo de portadas, disco de vinilo concéntrico y carrusel horizontal de destacados.
- **Tarjetas de vinilo (`.vinyl-card`):** portada cuadrada con disco asomando al pasar el cursor, condición, stock, precio y botones *Ver detalle* / *Añadir*.
- **Batea "Sobre La Vitrola":** 3 compartimentos ilustrados (*Envíos Seguros*, *Calidad Garantizada* y *Stock en Tiempo Real*).

---

## D. Organización y distribución de tareas

| Integrante | Rama Git | Responsabilidades | Estado |
| --- | --- | --- | --- |
| **Katerin Sepúlveda Ibacache** (Integrante 1) | `feat/backend-api` | Esquema SQLite; inicialización de tablas y seed; API REST de productos (listado, detalle, búsqueda por título/artista/género y CRUD administrativo con `x-admin-key`); validaciones; registro transaccional de compras y actualización de stock; documentación del backend. | Completado |
| **Liberata del Carmen Aramayo** (Integrante 2) | `feat/frontend-catalogo` | Diseño UI, identidad visual, estructura base de React + Vite, navegación responsive, Home, Catálogo con filtros y vista de detalle del producto. | Completado |
| **Chiara Madera** (Integrante 3) | `feat/carrito-checkout-integracion-api` | Estado global de tienda y carrito (`StoreContext`), pantalla de carrito, resumen y confirmación de compra con validaciones, capa de servicios (`services/api.js`), sincronización de stock e integración con API REST y coordinación de documentación. | Completado |

---

## E. Modelo de datos (SQLite)

- **`products`:** `id`, `title`, `artist`, `description`, `condition`, `genre_music`, `year`, `featured`, `price`, `stock`, `image_url`.
  - `condition` acepta `vintage` o `nuevo`.
  - `featured` se almacena como `0` o `1`.
  - `price` y `stock` no pueden ser negativos (`CHECK`).
- **`orders`:** `id`, `code`, `created_at`, `customer`, `email`, `shipping_method`, `address`, `payment_method`, `coupon_code`, `discount`, `shipping_cost`, `total`.
- **`order_items`:** `id`, `order_id` (FK → `orders.id`), `product_id` (FK → `products.id`), `quantity`, `unit_price`.
  - La cantidad debe ser mayor que cero.
  - Una compra, sus artículos y la reducción de stock se procesan dentro de una transacción para evitar registros parciales.
- **`coupons`:** `id`, `code` (UNIQUE), `discount_type` (`percent` | `fixed`), `discount_value`, `min_subtotal`, `max_uses`, `used_count`, `expires_at`, `active`.

---

## F. Ajustes y acuerdos de integración

- **Estado global unificado:** el estado del catálogo y el carrito se consolidó en `StoreContext` (`frontend/src/context/StoreContext.jsx`) junto con la capa centralizada de llamadas `fetch` en `frontend/src/services/api.js`.
- **Sincronización de stock:** el detalle consulta `GET /api/products/:id` y el checkout refresca el catálogo contra `GET /api/products` tanto al confirmar `POST /api/orders` como ante errores de stock en servidor.
- **Seed inicial ampliada e idempotente:** `backend/src/db/seed.js` carga los **17 vinilos** con portadas locales y **3 cupones promocionales** (`VINILO10`, `VITROLA15`, `BIENVENIDA`), evitando duplicados al re-ejecutar `npm run seed`.
- **Entorno Node.js:** se recomienda **Node 20 o 22 LTS** para garantizar compatibilidad de `better-sqlite3` sin errores de compilación nativa.

---

## G. Historial de cambios en la planificación

| Fecha | Cambio realizado | Motivo |
| --- | --- | --- |
| `2026-12-02` | Definición inicial de **La Vitrola**, paleta de colores y arquitectura de páginas. | Inicio de la planificación del Trabajo Final Integrador. |
| `2026-12-03` | Modularización de estilos (`base.css`, `components.css`, `pages.css`), catálogo editorial de vinilos y flujo de checkout por pasos. | Consolidación del diseño y buenas prácticas de frontend. |
| `2026-12-07` | Migración completa a React 19 + Vite 6 + React Router 7 en `frontend/`, integración con backend Express + SQLite, validaciones de checkout, ampliación idempotente de `seed.js` y unificación de documentación. | Cierre de integración Full-Stack entre frontend y backend. |
| `2026-12-13` | Suite de 21 tests de integración (`node:test`), cupones validados en servidor (`POST /api/coupons/validate`), paginación/filtros SQL en `GET /api/products`, historial de pedidos (`/pedidos`), Swagger UI (`/api/docs`), comprobante PDF, preview de audio y colección de Postman. | Consolidación de funcionalidades avanzadas, seguridad en servidor y DX. |
| `2026-12-15` | Auditoría post-merge (rate limiting en `/api/coupons`, validaciones CRUD admin, sincronización de OpenAPI/Postman/docs), mejoras de accesibilidad WCAG 2.1 AA, SEO con Open Graph/JSON-LD, `React.lazy` y documento de arquitectura (`docs/arquitectura.md`). | Pulido final de calidad, accesibilidad, rendimiento y documentación para entrega. |
