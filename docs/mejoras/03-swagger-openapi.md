# Mejora 3 — Documentación interactiva Swagger / OpenAPI (`/api/docs`)

**Fecha:** 13/12/2026  
**Rama sugerida:** `feat/swagger-api-docs`  
**Alcance:** Backend (Express + OpenAPI 3.0)

---

## 1. Objetivo
Exponer documentación interactiva de la API REST directamente desde el backend en **`/api/docs`** (junto al esquema crudo en **`/api/docs.json`**), permitiendo explorar todos los endpoints, esquemas de datos, códigos de error y ejecutar pruebas en vivo desde el navegador, incluyendo las rutas protegidas con `x-admin-key`.

---

## 2. Cambios realizados

| Archivo | Tipo | Descripción |
| --- | --- | --- |
| `backend/src/docs/openapi.js` | Nuevo | Especificación **OpenAPI 3.0.3** completa con servidores, tags (`Health`, `Products`, `Coupons`, `Orders`), esquema de seguridad `AdminKeyAuth` (`x-admin-key` en header), schemas (`Product`, `ProductInput`, `PaginatedProductsResponse`, `CouponValidateResponse`, `CreateOrderRequest`, `CreateOrderResponse`, `OrderDetail`, `ErrorResponse`) y todos los paths de la API. |
| `backend/src/routes/docs.routes.js` y `backend/src/app.js` | Nuevo / Modificación | Expone `GET /api/docs.json` con la especificación cruda y `GET /api/docs` sirviendo **Swagger UI** (vía CDN `swagger-ui-dist@5`) sin agregar dependencias pesadas a `backend/package.json`. |
| `backend/README.md` | Modificación | Documenta `/api/docs` y `/api/docs.json` en la tabla de rutas y agrega la sección de uso de Swagger UI. |

### Rutas documentadas en OpenAPI 3.0.3
- `GET /api/health` (`200`)
- `GET /api/products` — listado completo o paginado/filtrado en SQL (`200`)
- `POST /api/products` — protegido con `x-admin-key` (`201`, `400`, `403`)
- `GET /api/products/title?title=...` (`200`, `400`)
- `GET /api/products/artist?artist=...` (`200`, `400`)
- `GET /api/products/genre?genre=...` (`200`, `400`)
- `GET /api/products/{id}` (`200`, `404`)
- `PUT /api/products/{id}` — protegido con `x-admin-key` (`200`, `400`, `403`, `404`)
- `DELETE /api/products/{id}` — protegido con `x-admin-key` (`200`, `403`, `404`)
- `POST /api/coupons/validate` (`200`, `400`, `404`)
- `GET /api/orders?email=...` (`200`, `400`)
- `GET /api/orders/{code}` (`200`, `404`)
- `POST /api/orders` (`201`, `400`, `404`)

---

## 3. Pruebas y verificaciones realizadas

Con el servidor levantado (`node src/index.js`), se verificaron los siguientes endpoints y respuestas:

| Prueba | Resultado observado |
| --- | --- |
| `GET /api/health` | `HTTP 200` → `{"status":"ok"}` |
| `GET /api/docs/` | `HTTP 200` → HTML de Swagger UI renderizado correctamente |
| `GET /api/docs.json` | `HTTP 200` → JSON OpenAPI `3.0.3` válido con los `7` paths documentados |
| `GET /api/products` | `HTTP 200` → Arreglo JSON con los productos de SQLite |
| `POST /api/products` sin `x-admin-key` | `HTTP 403` → `Acceso denegado: clave de administrador inválida o ausente` |
| `POST /api/products` con `x-admin-key` inválida | `HTTP 403` → `Acceso denegado: clave de administrador inválida o ausente` |
| `POST /api/orders` con `items: []` | `HTTP 400` → `La compra debe incluir al menos un vinilo` |
| `GET /api/products/99999` | `HTTP 404` → `Producto no encontrado` |
| `POST /api/orders` con `productId: 99999` | `HTTP 404` → `El vinilo con ID 99999 no existe` |
| `POST /api/products` autorizado con `x-admin-key` | `HTTP 201` → Registro creado en SQLite y posteriormente eliminado |

