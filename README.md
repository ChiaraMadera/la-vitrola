# La Vitrola — Tienda Virtual de Vinilos

[![Live Demo](https://img.shields.io/badge/Demo%20en%20vivo-la--vitrola.netlify.app-00C7B7?logo=netlify&logoColor=fff)](https://la-vitrola.netlify.app/)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=fff)
![Node.js](https://img.shields.io/badge/Node.js-20%20%7C%2022%20LTS-339933?logo=node.js&logoColor=fff)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=fff)
![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?logo=sqlite&logoColor=fff)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?logo=bootstrap&logoColor=fff)

Aplicación web **full stack** de una disquería online especializada en discos de vinilo vintage y lanzamientos nuevos. Permite explorar el catálogo, consultar fichas técnicas y stock en tiempo real, gestionar un carrito con control estricto de inventario y confirmar compras con descuento de stock transaccional en SQLite.

> **Demo en vivo (Frontend):** [https://la-vitrola.netlify.app](https://la-vitrola.netlify.app/) *(modo demo simulado en el navegador con catálogo, cupones y checkout interactivo)*
>
> **Documentación detallada:** [Arquitectura (`docs/arquitectura.md`)](./docs/arquitectura.md) · [Backend (`backend/README.md`)](./backend/README.md) · [Frontend (`frontend/README.md`)](./frontend/README.md) · [Planificación (`docs/planificacion.md`)](./docs/planificacion.md) · [Postman (`docs/postman/README.md`)](./docs/postman/README.md)

---

## Tabla de contenidos

- [Vista previa](#vista-previa)
- [Características principales](#características-principales)
- [Stack tecnológico](#stack-tecnológico)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Inicio rápido](#inicio-rápido)
- [Variables de entorno](#variables-de-entorno)
- [API REST](#api-rest)
- [Flujo de trabajo con Git](#flujo-de-trabajo-con-git)
- [Equipo](#equipo)

---

## Vista previa

| Inicio (Hero y selección semanal) | Catálogo paginado y filtros SQL |
| :---: | :---: |
| ![Inicio de La Vitrola](./docs/screenshots/01-home.png) | ![Catálogo de vinilos](./docs/screenshots/02-catalogo.png) |

| Detalle editorial y control de stock | Checkout con cupón validado en servidor |
| :---: | :---: |
| ![Detalle de Abbey Road](./docs/screenshots/03-detalle.png) | ![Checkout con cupón VINILO10](./docs/screenshots/04-checkout.png) |

---

## Características principales

- **Catálogo con búsqueda y filtros:** filtrado por condición (*vintage* / *nuevo*), género musical, búsqueda con `debounce` y ordenamiento por destacados, precio o año.
- **Detalle de vinilo en tiempo real:** consulta `GET /api/products/:id`, muestra ficha técnica, tracklist por lado y deshabilita la compra cuando no hay stock disponible.
- **Carrito persistente con control de stock:** altas, modificación de cantidades sin superar el stock real, eliminación, vaciado, subtotales y total en vivo.
- **Checkout guiado por pasos:** flujo `Envío → Pago → Confirmar → Comprobante` con validaciones de contacto, dirección y tarjeta, cupones validados en servidor (`POST /api/coupons/validate`), registro en `POST /api/orders` y actualización automática de stock.
- **Historial de compras y Swagger UI:** consulta de órdenes por código (`#VIT-XXXXXX`) o email en `/pedidos` (`GET /api/orders/:code`, `GET /api/orders?email=`), comprobante imprimible en PDF y documentación interactiva OpenAPI en `/api/docs`.
- **Accesibilidad, SEO y Performance:** cumplimiento WCAG 2.1 AA (skip-link, foco visible, contrastes >= 4.5:1, formularios con `autoComplete`), Open Graph + JSON-LD (`WebSite` y `Product`/`Offer`), `robots.txt`, página 404 real y code splitting con `React.lazy`.
- **Pruebas automatizadas y colección Postman:** 21 tests de integración en `backend/` con `node:test` sobre SQLite temporal aislada y colección lista para importar en `docs/postman/`.
- **Persistencia transaccional:** las órdenes, sus ítems y el descuento de stock se ejecutan dentro de una transacción SQLite para evitar registros inconsistentes.

---

## Stack tecnológico

| Capa | Tecnologías |
| --- | --- |
| **Frontend** | React 19, Vite 6, React Router 7, Context API, Bootstrap 5.3, CSS modular |
| **Backend** | Node.js, Express, CORS, `dotenv` |
| **Base de datos** | SQLite (`better-sqlite3`) con claves foráneas y restricciones `CHECK` |
| **Herramientas** | Git, GitHub, Postman / Thunder Client |

---

## Estructura del proyecto

```text
la-vitrola/
├── backend/              # API REST + SQLite + tests + Swagger (ver backend/README.md)
├── frontend/             # SPA React + Vite + a11y/SEO (ver frontend/README.md)
├── docs/
│   ├── arquitectura.md   # Diagramas de flujo y decisiones técnicas (ADRs)
│   ├── planificacion.md  # Planificación del TP, identidad visual y modelo de datos
│   ├── postman/          # Colección de Postman lista para importar
│   └── mejoras/          # Registro detallado de mejoras implementadas
└── README.md
```

---

## Inicio rápido

### Requisitos previos

- **Node.js 20 o 22 LTS** *(recomendado: `better-sqlite3` puede fallar al compilar en versiones Current como Node 25/26)*
- npm
- Git

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd la-vitrola
```

### 2. Levantar el Backend (`http://localhost:3001`)

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

`npm run seed` es idempotente: carga los **17 vinilos iniciales** (con sus portadas locales) y **3 cupones de descuento** (`VINILO10`, `VITROLA15`, `BIENVENIDA`) sin duplicar registros existentes.

### 3. Levantar el Frontend (`http://localhost:5173`)

En otra terminal, desde la raíz del proyecto:

```bash
cd frontend
npm install
npm run dev
```

### 4. Verificar que todo funciona

- [ ] `cd backend && npm test` ejecuta los **21 tests de integración** en verde.
- [ ] `GET http://localhost:3001/api/health` responde `200 OK` y `http://localhost:3001/api/docs` abre Swagger UI.
- [ ] `http://localhost:5173` carga el catálogo paginado desde SQLite a través del proxy `/api`.
- [ ] Al confirmar una compra en `/checkout` (opcionalmente con cupón `VINILO10`), se muestra el comprobante `#VIT-XXXXXX`, se descuenta el stock y queda consultable en `/pedidos`.

---

## Variables de entorno

| Archivo | Variable | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `backend/.env` | `PORT` | `3001` | Puerto del servidor Express |
| `backend/.env` | `ADMIN_KEY` | — | Clave requerida en el header `x-admin-key` para CRUD de productos |
| `backend/.env` | `DB_PATH` | `./data/store.db` | Ruta del archivo SQLite (opcional) |
| `frontend/.env` | `VITE_API_URL` | `/api` | URL base de la API (opcional; usa proxy de Vite) |
| `frontend/.env` | `VITE_DATA_MODE` | `auto` | Modo de datos: `auto`, `api` o `local` |

---

## API REST

| Método | Ruta | Descripción | Acceso |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Verifica estado del servidor | Público |
| `GET` | `/api/docs` | Documentación interactiva Swagger UI (`/api/docs.json` OpenAPI 3.0.3) | Público |
| `GET` | `/api/products` | Lista vinilos (paginado y filtrado SQL con `page`, `limit`, `q`, `condition`, `genre`, `sort`, `in_stock`) | Público |
| `GET` | `/api/products/title?title=...` | Busca vinilos por título | Público |
| `GET` | `/api/products/artist?artist=...` | Busca vinilos por artista | Público |
| `GET` | `/api/products/genre?genre=...` | Filtra vinilos por género | Público |
| `GET` | `/api/products/:id` | Obtiene el detalle de un vinilo | Público |
| `POST` / `PUT` / `DELETE` | `/api/products` | Alta, edición y baja de catálogo | Admin (`x-admin-key`) |
| `POST` | `/api/coupons/validate` | Valida un cupón promocional en servidor | Público |
| `POST` | `/api/orders` | Valida stock/cupón, registra compra y descuenta stock | Público |
| `GET` | `/api/orders?email=...` | Lista el historial de compras de un cliente por email | Público |
| `GET` | `/api/orders/:code` | Consulta una orden puntual por código (`VIT-XXXXXX`) | Público |

<details>
<summary><strong>Ver ejemplos de contrato JSON (<code>GET /api/products</code> y <code>POST /api/orders</code>)</strong></summary>

#### Producto (`GET /api/products`)

```json
{
  "id": 1,
  "title": "Abbey Road",
  "artist": "The Beatles",
  "description": "Remastered 180g vinyl edition.",
  "condition": "nuevo",
  "genre_music": "Rock",
  "year": 1969,
  "featured": true,
  "price": 45000,
  "stock": 5,
  "image_url": "/imagenes/PRODUCTOS/ABBEY_ROAD_The_Beatles.jpg"
}
```

#### Request (`POST /api/orders`)

```json
{
  "customer": "Sofía Martínez",
  "email": "sofia@ejemplo.com",
  "shipping_method": "Envío a domicilio",
  "address": "Av. Corrientes 1240, CABA (CP C1043)",
  "payment_method": "Tarjeta de crédito / débito",
  "coupon_code": "VINILO10",
  "shipping_cost": 8500,
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 4, "quantity": 1 }
  ]
}
```

#### Response (`201 Created`)

```json
{
  "message": "Compra registrada exitosamente",
  "order_id": 10,
  "code": "VIT-482910",
  "subtotal": 182000,
  "discount": 18200,
  "coupon_code": "VINILO10",
  "shipping_cost": 8500,
  "total": 172300
}
```

</details>


---

## Equipo

| Integrante | Rol | Rama principal |
| --- | --- | --- |
| **Katerin Sepúlveda Ibacache** | Backend y Base de Datos (Node.js, Express, SQLite) | `feat/backend-api` |
| **Liberata del Carmen Aramayo** | Frontend: Estructura, Home, Catálogo y Diseño UI | `feat/frontend-catalogo` |
| **Chiara Madera** | Frontend: Carrito, Checkout, Integración API y Documentación | `feat/carrito-checkout-integracion-api` |
