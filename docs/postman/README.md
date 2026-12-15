# Colección de Postman — La Vitrola API

Archivo de colección versionado: [`la-vitrola.postman_collection.json`](./la-vitrola.postman_collection.json) (formato Postman Collection v2.1).

## Cómo importarla

1. Asegurate de tener el backend corriendo en `http://localhost:3001` (`cd backend && npm run dev`).
2. Abrí **Postman** (versión de escritorio) o la extensión **Thunder Client** en VS Code.
3. Hacé clic en **Import** y seleccioná `docs/postman/la-vitrola.postman_collection.json`.
4. (Opcional) Si cambiaste `PORT` o `ADMIN_KEY` en `backend/.env`, actualizá las variables de colección `baseUrl` y `adminKey`.

## Qué incluye (17 requests con tests automáticos)

1. **1. Salud y Catálogo (Público):** `GET /api/health`, `GET /api/products`, `GET /api/products/:id`, búsqueda por `title`, `artist` y `genre`.
2. **2. Compras (Público):** `POST /api/orders` válido (`201 Created`, descuenta stock).
3. **3. Administración — CRUD (`x-admin-key`):** `POST /api/products` (guarda automáticamente el ID creado en `createdProductId`), `PUT /api/products/{{createdProductId}}` y `DELETE /api/products/{{createdProductId}}`.
4. **4. Casos de Error (400, 403, 404):**
   - `400 Bad Request`: condición inválida, compra sin ítems y stock insuficiente.
   - `403 Forbidden`: creación sin header `x-admin-key` y con clave incorrecta.
   - `404 Not Found`: consulta y compra con `productId` inexistente (`99999`).

