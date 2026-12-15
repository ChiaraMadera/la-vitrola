# Backend de La Vitrola

API REST de la tienda de vinilos. Está construida con Node.js, Express y SQLite usando `better-sqlite3`.

## Requisitos

- Node.js 20 o 22 LTS *(recomendado para compatibilidad con `better-sqlite3`)*
- npm

## Estructura

```text
backend/
├── src/
│   ├── controllers/
│   │   ├── auth.admin.js          # Verificación de la clave de administrador
│   │   ├── coupons.controller.js  # Validación de cupones promocionales
│   │   ├── orders.controller.js   # Registro transaccional e historial de compras
│   │   └── products.controller.js # Catálogo paginado, filtros y CRUD admin
│   ├── db/
│   │   ├── database.js            # Conexión SQLite y esquema (products, orders, order_items, coupons)
│   │   └── seed.js                # Seed idempotente (17 vinilos + 3 cupones)
│   ├── docs/
│   │   └── openapi.js             # Especificación OpenAPI 3.0.3
│   ├── routes/
│   │   ├── coupons.routes.js      # Rutas de cupones (con rate limit)
│   │   ├── docs.routes.js         # /api/docs (Swagger UI) y /api/docs.json
│   │   ├── orders.routes.js       # Rutas de órdenes (con rate limit)
│   │   └── products.routes.js     # Rutas de productos (con rate limit)
│   ├── services/
│   │   └── coupons.service.js     # Reglas de negocio de cupones
│   ├── utils/
│   │   └── httpError.js           # Error HTTP tipado
│   ├── app.js                     # Configuración de Express (exportable para tests)
│   └── index.js                   # Inicio del servidor HTTP
├── tests/                         # Suites de integración (node:test + SQLite temporal)
├── package.json
└── README.md
```

### Carpetas principales

- `src/controllers/`: lógica para atender las solicitudes y comunicarse con la base de datos.
- `src/db/`: conexión, esquema SQLite y script de datos de ejemplo.
- `src/routes/`: asociación de las rutas HTTP con sus controladores.

## Instalación y configuración

Desde esta carpeta, instala las dependencias:

```bash
npm install
```

Crea un archivo `.env` en `backend/` con esta configuración:

```env
PORT=3001
ADMIN_KEY=vitrola2026 
# Opcional. Por defecto: ./data/store.db
# DB_PATH=./data/store.db
```

Usa una clave propia y no la compartas ni la subas al repositorio. El archivo `.env` está excluido por Git.

## Base de datos

La base de datos SQLite usa por defecto `backend/data/store.db` cuando ejecutas los comandos desde `backend/`. La carpeta se crea automáticamente si no existe.

Al iniciar el servidor, se crean automáticamente las tablas `products`, `orders`, `order_items` y `coupons` si todavía no existen.

Para cargar los vinilos y cupones de ejemplo en la base de datos (17 vinilos con portadas locales + 3 cupones promocionales), ejecuta:

```bash
npm run seed
```

El script es idempotente: omite productos que ya existan por `(title, artist)` y completa portadas faltantes sin duplicar registros.

## Ejecución

Modo desarrollo, con reinicio al detectar cambios:

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

Ejecutar tests de integración (usa una base SQLite temporal aislada):

```bash
npm test
```

El servidor escucha en `http://localhost:3001` por defecto. Puedes cambiar el puerto con `PORT`.

## API

Todas las rutas están bajo el prefijo `/api`.

| Método | Ruta | Descripción | Acceso |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Comprueba que el servidor responde | Público |
| `GET` | `/api/docs` | Documentación interactiva Swagger UI (OpenAPI 3.0) | Público |
| `GET` | `/api/docs.json` | Especificación OpenAPI 3.0 en JSON | Público |
| `GET` | `/api/products` | Lista los productos | Público |
| `GET` | `/api/products/title?title=abbey` | Busca productos por título | Público |
| `GET` | `/api/products/artist?artist=beatles` | Busca productos por artista | Público |
| `GET` | `/api/products/genre?genre=rock` | Filtra productos por género musical | Público |
| `GET` | `/api/products/:id` | Obtiene un producto por ID | Público |
| `POST` | `/api/products` | Crea un producto | Administrador |
| `PUT` | `/api/products/:id` | Actualiza un producto | Administrador |
| `DELETE` | `/api/products/:id` | Elimina un producto | Administrador |
| `POST` | `/api/coupons/validate` | Valida un cupón promocional en servidor | Público |
| `POST` | `/api/orders` | Registra una compra, valida cupón/stock y descuenta stock | Público |
| `GET` | `/api/orders?email=...` | Lista el historial de compras por email | Público |
| `GET` | `/api/orders/:code` | Consulta una orden puntual por código (`VIT-XXXXXX`) | Público |

Las operaciones de administrador requieren el encabezado `x-admin-key` con el mismo valor configurado en `ADMIN_KEY`.

### Crear o actualizar un producto

Los campos de producto usan `snake_case`. La condición debe ser `vintage` o `nuevo`. Para buscar por género se envía el parámetro `genre`; se compara con el campo `genre_music`.

```json
{
  "title": "Abbey Road",
  "artist": "The Beatles",
  "description": "Edición en vinilo",
  "condition": "nuevo",
  "genre_music": "Rock",
  "year": 1969,
  "featured": true,
  "price": 45000,
  "stock": 5,
  "image_url": "https://example.com/abbey-road.jpg"
}
```

Ejemplo de solicitud administrativa:

```bash
curl -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -H "x-admin-key: pon-aqui-una-clave-local" \
  -d "{\"title\":\"Abbey Road\",\"artist\":\"The Beatles\",\"description\":\"Edición en vinilo\",\"condition\":\"nuevo\",\"genre_music\":\"Rock\",\"year\":1969,\"featured\":true,\"price\":45000,\"stock\":5,\"image_url\":\"\"}"
```

### Registrar una compra

`customer`, `email`, `shipping_method`, `address`, `payment_method` e `items` son obligatorios. `coupon_code` y `shipping_cost` son opcionales (`shipping_cost` vale `0` por defecto). Los descuentos (10% por transferencia + cupón válido) se calculan exclusivamente en el servidor. Cada artículo debe incluir un ID de producto (`product_id`, `productId` o `id`) y `quantity`.

```json
{
  "customer": "Nombre del cliente",
  "email": "cliente@example.com",
  "shipping_method": "Envío a domicilio",
  "address": "Calle 123",
  "payment_method": "Transferencia",
  "coupon_code": "VINILO10",
  "shipping_cost": 1500,
  "items": [
    { "productId": 1, "quantity": 2 }
  ]
}
```

La compra, sus artículos y la reducción del stock se procesan dentro de una transacción. Si no hay stock suficiente o falla la operación, la compra no se completa parcialmente.

## Documentación interactiva (Swagger / OpenAPI)

Al iniciar el servidor, accedé a `http://localhost:3001/api/docs` para consultar los esquemas y probar cada endpoint en vivo (haciendo clic en **Authorize** e ingresando tu `ADMIN_KEY` para las rutas protegidas). También podés obtener la especificación OpenAPI 3.0 en JSON en `GET /api/docs.json`.